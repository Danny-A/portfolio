import type { GlobalConfig } from 'payload';

import { anyone, authenticated } from '../access';
import { revalidateGlobal } from '../hooks/revalidate';

export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  access: { read: anyone, update: authenticated },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'jobTitle', type: 'text', localized: true },
    { name: 'email', type: 'email' },
    { name: 'bookingUrl', type: 'text' },
    { name: 'linkedinUrl', type: 'text' },
    { name: 'availableFrom', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'availableFor', type: 'text', localized: true },
    { name: 'workArea', type: 'text', localized: true },
    { name: 'defaultShareImage', type: 'upload', relationTo: 'media' },
  ],
  hooks: { afterChange: [revalidateGlobal] },
};
