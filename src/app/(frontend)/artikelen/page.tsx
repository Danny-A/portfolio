import type { Metadata } from 'next';
import { Suspense } from 'react';

import BlogOverviewPage from '~/components/pages/BlogOverview';
import PageSkeleton from '~/components/PageSkeleton';
import { getPage, getPosts, getSiteSettings, requestDraft } from '~/lib/cms/queries';
import { buildMetadata } from '~/lib/seo';
import { pageUrl } from '~/lib/urls';

export async function generateMetadata(): Promise<Metadata> {
  const draft = await requestDraft();
  const [page, settings] = await Promise.all([getPage('blog-page', draft), getSiteSettings()]);

  return buildMetadata({
    meta: page.meta,
    url: pageUrl({ globalSlug: 'blog-page' }),
    fallbackTitle: page.title,
    defaultImage: settings.defaultShareImage,
  });
}

export default function Page() {
  return (
    <Suspense fallback={<PageSkeleton />}>
      <Content />
    </Suspense>
  );
}

async function Content() {
  const draft = await requestDraft();
  const [page, posts] = await Promise.all([getPage('blog-page', draft), getPosts(draft)]);

  return <BlogOverviewPage page={page} posts={posts} />;
}
