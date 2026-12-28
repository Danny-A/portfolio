import type { CollectionConfig } from 'payload';

import { authenticated, authenticatedOrPublished } from '../access';
import { previewAdmin } from '../fields/preview';
import { revalidateChange, revalidateDelete } from '../hooks/revalidate';

export const Work: CollectionConfig = {
  slug: 'work',
  labels: { singular: 'Work item', plural: 'Work' },
  access: {
    create: authenticated,
    read: authenticatedOrPublished,
    update: authenticated,
    delete: authenticated,
  },
  admin: {
    useAsTitle: 'company',
    defaultColumns: ['company', 'role', 'startDate', 'endDate'],
    ...previewAdmin({ collectionSlug: 'work' }),
  },
  defaultSort: '-startDate',
  fields: [
    { name: 'company', type: 'text', required: true },
    { name: 'role', type: 'text', required: true, localized: true },
    { name: 'location', type: 'text' },
    {
      type: 'row',
      fields: [
        {
          name: 'startDate',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' } },
        },
        {
          name: 'endDate',
          type: 'date',
          admin: {
            description: 'Leave empty for current work.',
            date: { pickerAppearance: 'monthOnly', displayFormat: 'MMMM yyyy' },
          },
          validate: (value: unknown, { siblingData }: { siblingData: unknown }) => {
            const { startDate } = siblingData as { startDate?: string };
            if (!value || !startDate) return true;
            return new Date(value as string) >= new Date(startDate) || 'The end date is before the start date.';
          },
        },
      ],
    },
    { name: 'description', type: 'richText', localized: true },
    { name: 'technologies', type: 'text', hasMany: true },
  ],
  versions: { drafts: true, maxPerDoc: 20 },
  hooks: {
    afterChange: [revalidateChange],
    afterDelete: [revalidateDelete],
  },
};
