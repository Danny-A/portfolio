// One-off migration from Contentful to Payload. Run with:
//   pnpm payload run scripts/import-contentful.ts
// Delete this script and the `contentful` dependency after the switch.
import { createClient } from 'contentful';
import { getPayload } from 'payload';

import config from '@payload-config';

type Any = any; // Contentful responses are only read here
type Locale = 'nl' | 'en-US';

const space = process.env.CONTENTFUL_SPACE_ID!;
const contentful = createClient({
  space,
  accessToken: process.env.CONTENTFUL_ACCESS_TOKEN!,
  environment: process.env.CONTENTFUL_ENVIRONMENT || 'master',
}).withAllLocales;

const payload = await getPayload({ config });
const context = { disableRevalidate: true };

// ---------- rich text ----------

const element = (type: string, children: Any[], extra: object = {}) => ({
  type,
  children,
  direction: 'ltr' as const,
  format: '' as const,
  indent: 0,
  version: 1,
  ...extra,
});

const textNodes = (value: string, format: number): Any[] =>
  value
    .split('\n')
    .flatMap((line, index) => [
      ...(index ? [{ type: 'linebreak', version: 1 }] : []),
      ...(line ? [{ type: 'text', text: line, format, detail: 0, mode: 'normal', style: '', version: 1 }] : []),
    ]);

const markBits: Record<string, number> = { bold: 1, italic: 2, underline: 8, code: 16 };

function inline(node: Any): Any[] {
  if (node.nodeType === 'text') {
    const format = node.marks.reduce((bits: number, mark: Any) => {
      if (!(mark.type in markBits)) throw new Error(`Unsupported mark: ${mark.type}`);
      return bits | markBits[mark.type];
    }, 0);
    return textNodes(node.value, format);
  }
  if (node.nodeType === 'hyperlink') {
    const fields = { linkType: 'custom', url: node.data.uri, newTab: true };
    return [element('link', node.content.flatMap(inline), { fields, version: 3 })];
  }
  throw new Error(`Unsupported inline node: ${node.nodeType}`);
}

function guessLanguage(code: string): string {
  const source = code.trim();
  if (/^(query|mutation|fragment)\b/.test(source)) return 'graphql';
  if (/^<\?php/.test(source)) return 'php';
  if (/^(\{|\[)\s*"/.test(source)) return 'json';
  if (/^(npm|pnpm|yarn|curl|git|drush|composer) /.test(source)) return 'bash';
  if (/\b(import|export|const|async|await|function|return)\b|=>/.test(source)) return 'typescript';
  return 'text';
}

const codeParagraph = (node: Any): string | null => {
  if (node.nodeType !== 'paragraph') return null;
  const texts = node.content.filter((child: Any) => child.nodeType === 'text' && child.value);
  const allCode = texts.length && texts.every((child: Any) => child.marks.some((mark: Any) => mark.type === 'code'));
  const code = texts.map((child: Any) => child.value).join('');
  return allCode && code.trim() ? code : null;
};

const plainText = (node: Any): string =>
  node.nodeType === 'text' ? node.value : (node.content || []).map(plainText).join('');

let codeBlocks = 0;

function block(node: Any): Any[] {
  const code = codeParagraph(node);
  if (code) {
    const language = guessLanguage(code);
    console.log(`  code [${language}] ${code.trim().split('\n')[0].slice(0, 70)}`);
    const fields = { id: `code-${++codeBlocks}`, blockName: '', blockType: 'Code', language, code };
    return [{ type: 'block', version: 2, format: '', fields }];
  }

  switch (node.nodeType) {
    case 'paragraph':
      return plainText(node).trim() ? [element('paragraph', node.content.flatMap(inline), { textFormat: 0 })] : [];
    case 'heading-1':
    case 'heading-2':
    case 'heading-3':
    case 'heading-4':
      return [element('heading', node.content.flatMap(inline), { tag: `h${node.nodeType.slice(-1)}` })];
    case 'unordered-list':
    case 'ordered-list': {
      const ordered = node.nodeType === 'ordered-list';
      const items = node.content.flatMap((item: Any) =>
        item.content.map((child: Any) =>
          child.nodeType === 'paragraph' ? child.content.flatMap(inline) : block(child),
        ),
      );
      return [
        element(
          'list',
          items.map((children: Any[], index: number) => element('listitem', children, { value: index + 1 })),
          { listType: ordered ? 'number' : 'bullet', tag: ordered ? 'ol' : 'ul', start: 1 },
        ),
      ];
    }
    case 'blockquote':
      return [
        element(
          'quote',
          node.content.flatMap((child: Any) => child.content.flatMap(inline)),
        ),
      ];
    case 'hr':
      return [{ type: 'horizontalrule', version: 1 }];
    default:
      throw new Error(`Unsupported node: ${node.nodeType}`);
  }
}

const lexical = (document: Any): Any =>
  document ? { root: element('root', document.content.flatMap(block)) } : undefined;

const textDocument = (text: string): Any =>
  lexical({ content: [{ nodeType: 'paragraph', content: [{ nodeType: 'text', value: text, marks: [] }] }] });

// ---------- helpers ----------

const entries = async (contentType: string): Promise<Any[]> =>
  (await contentful.getEntries({ content_type: contentType, include: 0, limit: 1000 } as Any)).items;

const single = async (contentType: string): Promise<Any> => {
  const [entry] = await entries(contentType);
  if (!entry) throw new Error(`Missing Contentful entry: ${contentType}`);
  return entry;
};

const read = (entry: Any, field: string, locale: Locale = 'nl') => entry?.fields[field]?.[locale];

const clean = (value?: string) => value?.replace(/\s+/g, ' ').trim();

const list = (value?: string) =>
  value
    ?.split(/,(?![^(]*\))/) // keep "CI/CD (GitLab, Azure DevOps)" together
    .map(item => item.trim())
    .filter(Boolean) ?? [];

const amsterdam = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Amsterdam' });

// Noon UTC keeps the calendar date the same in every time zone
const calendarDate = (value?: string, firstOfMonth = false) => {
  if (!value) return undefined;
  const [year, month, day] = amsterdam.format(new Date(value)).split('-');
  return `${year}-${month}-${firstOfMonth ? '01' : day}T12:00:00.000Z`;
};

const seoEntries = await entries('componentSeo');

const meta = (entry: Any, locale: Locale = 'nl') => {
  const link = read(entry, 'seoFields', locale);
  const seo = seoEntries.find(item => item.sys.id === link?.sys.id);
  if (!seo) return undefined;
  return {
    title: read(seo, 'pageTitle'),
    description: read(seo, 'pageDescription'),
    noindex: Boolean(read(seo, 'noindex')),
  };
};

// ---------- import ----------

const existing = await Promise.all([payload.count({ collection: 'posts' }), payload.count({ collection: 'work' })]);
if (existing.some(({ totalDocs }) => totalDocs > 0)) {
  throw new Error('Posts or work items already exist. Import into an empty database.');
}

const contact = await single('pageContact');
let cv: number | undefined;
const cvLink = read(contact, 'cv');
if (cvLink) {
  const asset: Any = await contentful.getAsset(cvLink.sys.id);
  const file = asset.fields.file.nl;
  const response = await fetch(`https:${file.url}`);
  if (!response.ok) throw new Error(`CV download failed: ${response.status}`);
  const data = Buffer.from(await response.arrayBuffer());
  const media = await payload.create({
    collection: 'media',
    data: { alt: asset.fields.title?.nl },
    file: { data, mimetype: file.contentType, name: file.fileName, size: data.length },
    context,
  });
  cv = media.id;
}

const home = await single('pageLanding');
const siteSettings = await single('siteSettings');
const contactSentence = clean(plainText(read(contact, 'description')));

await payload.updateGlobal({
  slug: 'site-settings',
  data: {
    name: read(home, 'title'),
    jobTitle: read(home, 'subtitle'),
    email: read(contact, 'emailAddress')?.replace('[at]', '@'),
    bookingUrl: 'https://cal.eu/dannyarntz/15min',
    linkedinUrl: 'https://www.linkedin.com/in/darntz/',
    availableFrom: calendarDate(read(siteSettings, 'availableFrom')),
    availableFor: clean(read(home, 'availableFor')),
    workArea: clean(read(home, 'workArea')),
  },
  context,
});

const publish = { _status: 'published' as const };

await payload.updateGlobal({
  slug: 'home',
  data: {
    title: read(home, 'title'),
    subtitle: read(home, 'subtitle'),
    intro: lexical(read(home, 'description')),
    stack: list(read(home, 'stack')),
    meta: meta(home),
    ...publish,
  },
  context,
});

for (const [slug, contentType] of [
  ['work-page', 'pageWorkOverview'],
  ['blog-page', 'pageBlogOverview'],
] as const) {
  const page = await single(contentType);
  await payload.updateGlobal({
    slug,
    data: {
      title: read(page, 'title'),
      intro: lexical(read(page, 'description')),
      meta: meta(page),
      ...publish,
    },
    context,
  });
}

await payload.updateGlobal({
  slug: 'contact-page',
  data: { title: contactSentence!, cv, meta: meta(contact), ...publish },
  context,
});

// The services page was hardcoded in the Next.js app, not in Contentful
await payload.updateGlobal({
  slug: 'services-page',
  data: {
    title: 'Diensten',
    intro: textDocument(
      'Ik ben een freelance lead front-end developer gevestigd in regio Utrecht. Ik bouw snelle, toegankelijke webapplicaties met React en Next.js, begeleid front-end teams en ontwikkel component libraries en design systems.',
    ),
    services: [
      {
        title: 'Freelance React & Next.js development',
        description:
          'Bouwen van snelle, toegankelijke webapplicaties. Van greenfield projecten tot het uitbreiden van bestaande projecten met React en Next.js.',
        tags: ['React', 'Next.js', 'TypeScript', 'Tailwind CSS'],
      },
      {
        title: 'Lead frontend development',
        description:
          'Technische leiding over frontend teams. Architectuurkeuzes, code reviews, standaarden opzetten en junior, medior en senior developers begeleiden.',
        tags: ['Team leadership', 'Architecture', 'Code review', 'Mentoring'],
      },
      {
        title: 'Design System development',
        description:
          'Opzetten of doorontwikkelen van component libraries en design systems. Van tokens en varianten tot documentatie en adoptie.',
        tags: ['Component libraries', 'Variants', 'Storybook', 'Tokens'],
      },
      {
        title: 'Codebase migratie & refactoring',
        description:
          'Snel gebouwde codebases omzetten naar onderhoudbare, schaalbare frontends. Van vibe-coded prototypes tot productie-waardige applicaties met de juiste structuur, typing en tooling.',
        tags: ['TypeScript', 'Refactoring', 'Code quality', 'Migration'],
      },
    ],
    meta: {
      title: 'Diensten | Danny Arntz',
      description:
        'Freelance React & Next.js development, lead front-end development en design system development in Nederland.',
    },
    ...publish,
  },
  context,
});

for (const item of await entries('pageWork')) {
  const description = read(item, 'description');
  const technologyLine = description?.content.find((node: Any) => /^\s*Technologieën:/.test(plainText(node)));

  await payload.create({
    collection: 'work',
    data: {
      company: clean(read(item, 'title'))!,
      role: clean(read(item, 'role'))!,
      location: clean(read(item, 'location')),
      startDate: calendarDate(read(item, 'startDate'), true)!,
      endDate: calendarDate(read(item, 'endDate'), true),
      description: lexical(
        description && { content: description.content.filter((node: Any) => node !== technologyLine) },
      ),
      technologies: technologyLine ? list(plainText(technologyLine).replace(/^\s*Technologieën:/, '')) : [],
      ...publish,
    },
    context,
  });
}

for (const post of await entries('pageBlogPost')) {
  const version = (locale: Locale) => ({
    title: read(post, 'title', locale),
    slug: read(post, 'slug', locale),
    excerpt: read(post, 'shortDescription', locale),
    content: lexical(read(post, 'content', locale)),
    meta: meta(post, locale),
  });

  const created = await payload.create({
    collection: 'posts',
    locale: 'nl',
    data: { ...version('nl'), publishedAt: calendarDate(read(post, 'publishedDate'))!, ...publish },
    context,
  });

  if (read(post, 'title', 'en-US')) {
    await payload.update({
      collection: 'posts',
      id: created.id,
      locale: 'en-US',
      data: { ...version('en-US'), ...publish },
      context,
    });
  }
}

console.log('Import finished.');
process.exit(0);
