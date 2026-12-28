import type { Metadata } from 'next';

import type { Media } from '~/payload-types';

import { asMedia } from './cms/media';
import { siteUrl } from './urls';

const siteName = 'Freelance senior front-end developer, Utrecht, Rotterdam en Amsterdam - Danny Arntz';

interface Meta {
  title?: string | null;
  description?: string | null;
  image?: number | Media | null;
  noindex?: boolean | null;
}

interface MetadataInput {
  meta?: Meta | null;
  url: string;
  fallbackTitle: string;
  fallbackDescription?: string | null;
  defaultImage?: number | Media | null;
}

export function buildMetadata({
  meta,
  url,
  fallbackTitle,
  fallbackDescription,
  defaultImage,
}: MetadataInput): Metadata {
  const title = meta?.title || fallbackTitle;
  const description =
    meta?.description ||
    fallbackDescription ||
    'Freelance front-end developer met ruime ervaring in de digitale industrie.';
  const image = asMedia(meta?.image) || asMedia(defaultImage);
  const images = [image?.url ? { url: image.url, alt: image.alt || '' } : { url: '/opengraph-image.png' }];

  return {
    metadataBase: new URL(siteUrl),
    title,
    description,
    alternates: { canonical: url },
    robots: meta?.noindex ? { index: false } : undefined,
    openGraph: { title, description, siteName, type: 'website', images },
    twitter: { card: 'summary_large_image', title, description, images },
  };
}
