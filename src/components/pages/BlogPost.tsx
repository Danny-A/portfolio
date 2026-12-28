import Link from 'next/link';
import striptags from 'striptags';

import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import type { LocalizedPost } from '~/lib/cms/queries';
import { formatDateFull } from '~/utils/formatDateFull';

type Props = LocalizedPost & {
  author: string;
};

// Helper to sanitize text by stripping all HTML tags
const sanitizeText = (text: string) => striptags(text);

export default function BlogPostPage({ post, locale, alternatives, author }: Props) {
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    headline: sanitizeText(post.title),
    datePublished: post.publishedAt,
    author: { '@type': 'Person', name: sanitizeText(author) },
  };

  const otherLocales = alternatives.filter(alt => alt.locale !== locale);

  return (
    <div className="mx-auto max-w-2xl px-4">
      <div className="mb-6 flex items-center justify-between">
        <Link
          href="/artikelen"
          className="inline-flex items-center text-sm text-primary transition hover:text-secondary hover:underline">
          ← Terug naar overzicht
        </Link>

        {otherLocales.length > 0 && (
          <div className="flex items-center gap-2 text-sm">
            <span className="text-gray-600">Language:</span>
            {otherLocales.map(alt => (
              <Link
                key={alt.locale}
                href={`/artikelen/${alt.slug}`}
                className="text-primary transition hover:text-secondary hover:underline">
                {alt.locale === 'nl' ? 'Nederlands' : 'English'}
              </Link>
            ))}
          </div>
        )}
      </div>
      <article lang={locale === 'en-US' ? 'en' : 'nl'} className="flex flex-col gap-8">
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd).replace(/</g, '\\u003c') }}
        />
        <div className="flex flex-col gap-4">
          <Heading as="h1" size="3xl">
            {post.title}
          </Heading>

          {post.excerpt && <p className="text-lg text-gray-700">{post.excerpt}</p>}

          <div className="flex items-center gap-4 text-sm text-gray-600">
            <time dateTime={post.publishedAt}>{formatDateFull(post.publishedAt)}</time>
            <span>•</span>
            <span>{author}</span>
          </div>
        </div>

        <div className="rounded-md bg-white p-8 shadow-elevation-high">
          <RichText data={post.content} />
        </div>
      </article>
    </div>
  );
}
