import { Heading } from '@kit/ui/heading';

import { BlogPagination } from './_components/blog-pagination';
import { BlogPostCard } from './_components/blog-post-card';
import { getPaginatedPosts } from '~/lib/server/posts';
import { withI18n } from '~/lib/i18n/with-i18n';

interface HomeProps {
  searchParams: Promise<{ page?: string }>;
}

async function Home({ searchParams }: HomeProps) {
  const params = await searchParams;
  const currentPage = Math.max(1, parseInt(params.page || '1', 10));

  const { posts, totalPages } = await getPaginatedPosts(currentPage);

  return (
    <div className="container mx-auto mt-4 py-8">
      <Heading level={1} className="mb-8">
        Blog Posts
      </Heading>

      {posts.length === 0 ? (
        <div className="rounded-lg border bg-card p-8 text-center">
          <p className="text-muted-foreground">
            No blog posts yet. Check back soon!
          </p>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="space-y-6">
            {posts.map((post) => (
              <BlogPostCard key={post.id} post={post} />
            ))}
          </div>

          {totalPages > 1 && (
            <BlogPagination
              currentPage={currentPage}
              totalPages={totalPages}
              basePath="/"
            />
          )}
        </div>
      )}
    </div>
  );
}


// Enable ISR with revalidation every 60 seconds
export const revalidate = 60;

export default withI18n(Home);
