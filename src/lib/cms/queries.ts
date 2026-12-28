import { cacheLife, cacheTag } from 'next/cache';
import { draftMode } from 'next/headers';
import { connection } from 'next/server';
import { getPayload } from 'payload';

import { CMS_TAG } from '~/hooks/revalidate';
import type { Config, Post } from '~/payload-types';

import config from '@payload-config';

export type Locale = Config['locale'];
type PageSlug = 'home' | 'services-page' | 'work-page' | 'blog-page' | 'contact-page';

const locales: Locale[] = ['nl', 'en-US'];

// The build has no database, so content is only read while handling a request.
// Call this before any query.
export async function requestDraft(): Promise<boolean> {
  await connection();
  return (await draftMode()).isEnabled;
}

// The Local API skips access control by default. Visitors must go through it,
// otherwise drafts would be public.
const access = (draft: boolean) => ({ draft, overrideAccess: draft });

export async function getSiteSettings() {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });
  return payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false });
}

export async function getPage<T extends PageSlug>(slug: T, draft: boolean): Promise<Config['globals'][T]> {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });
  const page = await payload.findGlobal({ slug, depth: 1, ...access(draft) });
  return page as Config['globals'][T];
}

export async function getWork(draft: boolean) {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });
  const { docs } = await payload.find({ collection: 'work', sort: '-startDate', pagination: false, ...access(draft) });
  return docs;
}

export async function getPosts(draft: boolean) {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'posts',
    sort: '-publishedAt',
    pagination: false,
    depth: 0,
    select: { title: true, slug: true, publishedAt: true },
    ...access(draft),
  });
  return docs;
}

export interface Alternative {
  locale: Locale;
  slug: string;
}

export interface LocalizedPost {
  post: Post;
  locale: Locale;
  alternatives: Alternative[];
}

// The locale follows from the slug: each language has its own
export async function getPostBySlug(slug: string, draft: boolean): Promise<LocalizedPost | null> {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });

  for (const locale of locales) {
    const { docs } = await payload.find({
      collection: 'posts',
      where: { slug: { equals: slug } },
      locale,
      fallbackLocale: false,
      limit: 1,
      depth: 1,
      ...access(draft),
    });

    const post = docs[0];
    if (!post) continue;

    const all = await payload.findByID({ collection: 'posts', id: post.id, locale: 'all', depth: 0, ...access(draft) });
    const slugs = all.slug as unknown as Partial<Record<Locale, string>>;
    const alternatives = locales.flatMap(code => (slugs[code] ? [{ locale: code, slug: slugs[code] }] : []));

    return { post, locale, alternatives };
  }

  return null;
}

export async function getPostUrls() {
  'use cache';
  cacheLife('hours');
  cacheTag(CMS_TAG);

  const payload = await getPayload({ config });
  const { docs } = await payload.find({
    collection: 'posts',
    locale: 'all',
    pagination: false,
    depth: 0,
    select: { slug: true, updatedAt: true },
    ...access(false),
  });

  return docs.flatMap(doc => {
    const slugs = doc.slug as unknown as Partial<Record<Locale, string>>;
    return locales.flatMap(code => (slugs[code] ? [{ slug: slugs[code], updatedAt: doc.updatedAt }] : []));
  });
}
