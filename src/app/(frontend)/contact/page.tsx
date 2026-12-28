import type { Metadata } from 'next';
import { Suspense } from 'react';

import ContactPage from '~/components/pages/Contact';
import PageSkeleton from '~/components/PageSkeleton';
import { getPage, getSiteSettings, requestDraft } from '~/lib/cms/queries';
import { buildMetadata } from '~/lib/seo';
import { pageUrl } from '~/lib/urls';
import { formatDate } from '~/utils/formatDate';

export async function generateMetadata(): Promise<Metadata> {
  const draft = await requestDraft();
  const [page, settings] = await Promise.all([getPage('contact-page', draft), getSiteSettings()]);
  const description = page.meta?.description?.replace('{availableFrom}', formatDate(settings.availableFrom || ''));

  return buildMetadata({
    meta: { ...page.meta, description },
    url: pageUrl({ globalSlug: 'contact-page' }),
    fallbackTitle: `Contact | ${settings.name}`,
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
  const [page, settings] = await Promise.all([getPage('contact-page', draft), getSiteSettings()]);

  return <ContactPage page={page} settings={settings} />;
}
