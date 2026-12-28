import { seoPlugin } from '@payloadcms/plugin-seo';
import type { Field } from 'payload';

import { pageUrl } from './lib/urls';

// The preview and overview fields are UI-only and cannot be localised
const localize = (field: Field): Field =>
  field.type === 'text' || field.type === 'textarea' || field.type === 'upload'
    ? ({ ...field, localized: true } as Field)
    : field;

export const seo = seoPlugin({
  collections: ['posts'],
  globals: ['home', 'services-page', 'work-page', 'blog-page', 'contact-page'],
  uploadsCollection: 'media',
  tabbedUI: true,
  fields: ({ defaultFields }) => [...defaultFields.map(localize), { name: 'noindex', type: 'checkbox' }],
  generateTitle: ({ doc }) => `${doc?.title ?? ''} | Danny Arntz`,
  generateDescription: ({ doc }) => doc?.excerpt ?? '',
  generateImage: ({ doc }) => doc?.heroImage ?? '',
  generateURL: ({ doc, collectionSlug, globalSlug }) => pageUrl({ collectionSlug, globalSlug, slug: doc?.slug }),
});
