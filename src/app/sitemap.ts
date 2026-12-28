import type { MetadataRoute } from 'next';
import { connection } from 'next/server';

import { getPostUrls } from '~/lib/cms/queries';
import { pageUrl } from '~/lib/urls';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const posts = await getPostUrls();

  const pages: MetadataRoute.Sitemap = [
    { url: pageUrl({ globalSlug: 'home' }), changeFrequency: 'monthly', priority: 1 },
    { url: pageUrl({ globalSlug: 'work-page' }), changeFrequency: 'weekly', priority: 0.8 },
    { url: pageUrl({ globalSlug: 'services-page' }), changeFrequency: 'weekly', priority: 0.8 },
    { url: pageUrl({ globalSlug: 'contact-page' }), changeFrequency: 'weekly', priority: 0.5 },
    { url: pageUrl({ globalSlug: 'blog-page' }), changeFrequency: 'weekly', priority: 0.7 },
  ];

  return [
    ...pages,
    ...posts.map(post => ({
      url: pageUrl({ collectionSlug: 'posts', slug: post.slug }),
      lastModified: new Date(post.updatedAt),
      changeFrequency: 'monthly' as const,
      priority: 0.6,
    })),
  ];
}
