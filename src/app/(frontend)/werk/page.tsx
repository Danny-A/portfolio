import type { Metadata } from 'next';
import { Suspense } from 'react';

import WerkPage from '~/components/pages/Werk';
import PageSkeleton from '~/components/PageSkeleton';
import { getPage, getSiteSettings, getWork, requestDraft } from '~/lib/cms/queries';
import { buildMetadata } from '~/lib/seo';
import { pageUrl } from '~/lib/urls';

export async function generateMetadata(): Promise<Metadata> {
  const draft = await requestDraft();
  const [page, settings] = await Promise.all([getPage('work-page', draft), getSiteSettings()]);

  return buildMetadata({
    meta: page.meta,
    url: pageUrl({ globalSlug: 'work-page' }),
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
  const [page, work] = await Promise.all([getPage('work-page', draft), getWork(draft)]);

  return <WerkPage page={page} work={work} />;
}
