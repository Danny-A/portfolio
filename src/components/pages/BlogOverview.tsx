import Link from 'next/link';

import Heading from '~/components/Heading';
import RichText from '~/components/RichText';
import type { BlogPage, Post } from '~/payload-types';
import { formatDate } from '~/utils/formatDate';

type Props = {
  page: BlogPage;
  posts: Pick<Post, 'id' | 'title' | 'slug' | 'publishedAt'>[];
};

export default function BlogOverviewPage({ page, posts }: Props) {
  return (
    <div className="mx-auto max-w-xl px-4">
      <div className="flex flex-col gap-8">
        <Heading as="h1" size="3xl">
          {page.title}
        </Heading>

        <RichText data={page.intro} />

        <div className="flex flex-col gap-0">
          {posts.map((post, index) => (
            <div key={post.id}>
              <Link href={`/artikelen/${post.slug}`} className="block py-3 transition-colors hover:text-secondary">
                <span className="flex items-baseline gap-2">
                  <span className="flex-1 pr-4 font-medium">{post.title}</span>
                  <time className="text-sm text-gray-600">{formatDate(post.publishedAt, 'd/MM/yy')}</time>
                </span>
              </Link>
              {index < posts.length - 1 && <hr className="border-gray-200" />}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
