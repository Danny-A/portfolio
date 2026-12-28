import type { Metadata } from 'next';
import Link from 'next/link';
import { notFound } from 'next/navigation';
import { Suspense } from 'react';

import BlogPostPage from '~/components/pages/BlogPost';
import { getPostBySlug, getSiteSettings, requestDraft } from '~/lib/cms/queries';
import { buildMetadata } from '~/lib/seo';
import { pageUrl } from '~/lib/urls';

type Props = {
  params: Promise<{ slug: string }>;
};

const postUrl = (slug: string) => pageUrl({ collectionSlug: 'posts', slug });

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const draft = await requestDraft();
  const { slug } = await params;
  const [result, settings] = await Promise.all([getPostBySlug(slug, draft), getSiteSettings()]);

  if (!result) {
    return {};
  }

  const { post, alternatives } = result;
  const metadata = buildMetadata({
    meta: post.meta,
    url: postUrl(slug),
    fallbackTitle: post.title,
    fallbackDescription: post.excerpt,
    defaultImage: post.heroImage || settings.defaultShareImage,
  });

  if (alternatives.length > 1) {
    const languages = Object.fromEntries(alternatives.map(alt => [alt.locale, postUrl(alt.slug)]));
    languages['x-default'] = postUrl(alternatives.find(alt => alt.locale === 'nl')?.slug || slug);
    metadata.alternates = { ...metadata.alternates, languages };
  }

  return metadata;
}

export default function Page({ params }: Props) {
  return (
    <Suspense fallback={<BlogPostSkeleton />}>
      <Post params={params} />
    </Suspense>
  );
}

async function Post({ params }: Props) {
  const draft = await requestDraft();
  const { slug } = await params;
  const [result, settings] = await Promise.all([getPostBySlug(slug, draft), getSiteSettings()]);

  if (!result) {
    notFound();
  }

  return <BlogPostPage {...result} author={settings.name} />;
}

function BlogPostSkeleton() {
  return (
    <div className="mx-auto max-w-2xl px-4" aria-busy="true">
      <div className="mb-6">
        <Link
          href="/artikelen"
          className="inline-flex items-center text-sm text-primary transition hover:text-secondary hover:underline">
          ← Terug naar overzicht
        </Link>
      </div>
      <div className="flex animate-pulse flex-col gap-8">
        <div className="flex flex-col gap-4">
          <div className="h-10 w-3/4 rounded-md bg-gray-200" />
          <div className="h-6 w-full rounded-md bg-gray-200" />
          <div className="h-4 w-1/3 rounded-md bg-gray-200" />
        </div>
        <div className="h-96 rounded-md bg-white shadow-elevation-high" />
      </div>
    </div>
  );
}
