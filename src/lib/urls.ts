export const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://dannyarntz.nl';

const globalPaths: Record<string, string> = {
  home: '/',
  'services-page': '/diensten',
  'work-page': '/werk',
  'blog-page': '/artikelen',
  'contact-page': '/contact',
};

interface PageRef {
  collectionSlug?: string;
  globalSlug?: string;
  slug?: string | null;
}

// Single source for public paths: sitemap, canonical URLs, SEO preview and draft preview
export const pagePath = ({ collectionSlug, globalSlug, slug }: PageRef): string => {
  if (collectionSlug === 'posts') return slug ? `/artikelen/${encodeURIComponent(slug)}` : '/artikelen';
  if (collectionSlug === 'work') return '/werk';
  return (globalSlug && globalPaths[globalSlug]) || '/';
};

export const pageUrl = (ref: PageRef): string => new URL(pagePath(ref), siteUrl).toString().replace(/\/$/, '');

export const previewPath = (ref: PageRef): string => `/next/preview?path=${encodeURIComponent(pagePath(ref))}`;
