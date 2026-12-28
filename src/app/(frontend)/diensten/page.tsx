import type { Metadata } from 'next';
import { Suspense } from 'react';

import DienstenPage from '~/components/pages/Diensten';
import PageSkeleton from '~/components/PageSkeleton';
import { getPage, getSiteSettings, requestDraft } from '~/lib/cms/queries';
import { buildMetadata } from '~/lib/seo';
import { pageUrl } from '~/lib/urls';

export async function generateMetadata(): Promise<Metadata> {
  const draft = await requestDraft();
  const [page, settings] = await Promise.all([getPage('services-page', draft), getSiteSettings()]);

  return buildMetadata({
    meta: page.meta,
    url: pageUrl({ globalSlug: 'services-page' }),
    fallbackTitle: `${page.title} | ${settings.name}`,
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
  const [page, settings] = await Promise.all([getPage('services-page', draft), getSiteSettings()]);

  return <DienstenPage page={page} settings={settings} />;
}
