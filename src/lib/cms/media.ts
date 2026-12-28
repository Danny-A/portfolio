import type { Media } from '~/payload-types';

// Upload fields are either populated documents or bare ids
export const asMedia = (value: number | Media | null | undefined): Media | null =>
  value && typeof value === 'object' ? value : null;
