import { BlocksFeature, CodeBlock, lexicalEditor } from '@payloadcms/richtext-lexical';
import type { CollectionConfig } from 'payload';

import { authenticated, authenticatedOrPublished } from '../access';
import { previewAdmin } from '../fields/preview';
import { revalidateChange, revalidateDelete } from '../hooks/revalidate';

export const codeLanguages = {
  typescript: 'TypeScript',
  tsx: 'TSX',
  javascript: 'JavaScript',
  jsx: 'JSX',
  json: 'JSON',
  graphql: 'GraphQL',
  php: 'PHP',
  bash: 'Bash',
  yaml: 'YAML',
  html: 'HTML',
  css: 'CSS',
  text: 'Plain text',
};

export const Posts: CollectionConfig = {
  slug: 'posts',
  access: {
    create: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
    delete: authenticated,
  },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'publishedAt', '_status'],
    ...previewAdmin({ collectionSlug: 'posts' }),
  },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true, localized: true },
    { name: 'excerpt', type: 'textarea', localized: true },
    {
      name: 'content',
      type: 'richText',
      required: true,
      localized: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [
          ...defaultFeatures,
          BlocksFeature({ blocks: [CodeBlock({ defaultLanguage: 'typescript', languages: codeLanguages })] }),
        ],
      }),
    },
    { name: 'heroImage', type: 'upload', relationTo: 'media', admin: { position: 'sidebar' } },
    {
      name: 'slug',
      type: 'text',
      required: true,
      unique: true,
      index: true,
      localized: true,
      admin: { position: 'sidebar', description: 'Part of the URL. Changing it breaks existing links.' },
    },
    {
      name: 'publishedAt',
      type: 'date',
      required: true,
      defaultValue: () => new Date().toISOString(),
      admin: { position: 'sidebar', date: { pickerAppearance: 'dayOnly' } },
    },
  ],
  versions: { drafts: { autosave: { interval: 375 } }, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateChange],
    afterDelete: [revalidateDelete],
  },
};
