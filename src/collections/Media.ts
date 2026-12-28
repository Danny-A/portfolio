import path from 'node:path';

import type { CollectionConfig } from 'payload';

import { anyone, authenticated } from '../access';
import { revalidateChange, revalidateDelete } from '../hooks/revalidate';

export const Media: CollectionConfig = {
  slug: 'media',
  access: {
    create: authenticated,
    read: anyone,
    update: authenticated,
    delete: authenticated,
  },
  upload: {
    // The volume in production is mounted here
    staticDir: path.resolve(process.cwd(), 'media'),
    mimeTypes: ['image/*', 'application/pdf'],
  },
  fields: [
    {
      name: 'alt',
      type: 'text',
      localized: true,
      validate: (value: unknown, { data }: { data: unknown }) => {
        const mimeType = (data as { mimeType?: string })?.mimeType;
        return !mimeType?.startsWith('image/') || Boolean(value) || 'Describe the image.';
      },
    },
  ],
  hooks: {
    afterChange: [revalidateChange],
    afterDelete: [revalidateDelete],
  },
};
