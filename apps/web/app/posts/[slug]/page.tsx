import Link from 'next/link';
import { notFound } from 'next/navigation';
import { formatDistanceToNow } from 'date-fns';
import { ArrowLeft } from 'lucide-react';

import { Button } from '@kit/ui/button';
import { Heading } from '@kit/ui/heading';

import { getSupabaseServerClient } from '@kit/supabase/server-client';
import { getPostBySlug } from '~/lib/server/posts';
import { DeletePostButton } from './_components/delete-post-button';
import { withI18n } from '~/lib/i18n/with-i18n';

interface PostPageProps {
  params: Promise<{ slug: string }>;
}

async function PostPage({ params }: PostPageProps) {
  const { slug } = await params;
  const post = await getPostBySlug(slug);

  if (!post) {
    notFound();
  }

  // Get current user to check if they're the author
  const client = getSupabaseServerClient();
  const { data } = await client.auth.getClaims();
  const claims = data?.claims;
  const currentUserId = claims?.sub || claims?.id;
  const isAuthor = !!currentUserId && currentUserId === post.author_id;

  const formattedDate = formatDistanceToNow(new Date(post.published_at), {
    addSuffix: true,
  });

  return (
    <article className="container mx-auto mt-4 max-w-4xl py-8">
      <div className="mb-6 flex items-center justify-between">
        <Button asChild variant="ghost" className="gap-2">
          <Link href="/">
            <ArrowLeft className="h-4 w-4" />
            Back to Posts
          </Link>
        </Button>

        {isAuthor && (
          <DeletePostButton postId={post.id} postTitle={post.title} />
        )}
      </div>

      <header className="mb-8">
        <Heading level={1} className="mb-4">
          {post.title}
        </Heading>

        <div className="flex items-center gap-4 text-sm text-muted-foreground">
          <div className="flex items-center gap-2">
            <span className="font-medium">
              {post.author?.name || post.author?.email || 'Unknown Author'}
            </span>
          </div>
          <time dateTime={post.published_at}>{formattedDate}</time>
        </div>
      </header>

      <div className="prose prose-lg dark:prose-invert max-w-none">
        <div className="whitespace-pre-wrap break-words">{post.body}</div>
      </div>
    </article>
  );
}

// Enable ISR with revalidation every 60 seconds
export const revalidate = 60;

export default withI18n(PostPage);

