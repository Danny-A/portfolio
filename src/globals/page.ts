import type { Field, GlobalConfig } from 'payload';

import { authenticated, authenticatedOrPublished } from '../access';
import { previewAdmin } from '../fields/preview';
import { revalidateGlobal } from '../hooks/revalidate';

// Shared setup for the single pages: drafts, access, preview and revalidation
export const pageGlobal = (slug: string, label: string, fields: Field[]): GlobalConfig => ({
  slug,
  label,
  access: { read: authenticatedOrPublished, update: authenticated },
  admin: previewAdmin({ globalSlug: slug }),
  fields,
  versions: { drafts: { autosave: { interval: 375 } }, max: 20 },
  hooks: { afterChange: [revalidateGlobal] },
});

export const title: Field = { name: 'title', type: 'text', required: true, localized: true };
export const intro: Field = { name: 'intro', type: 'richText', localized: true };
