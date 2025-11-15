import Link from 'next/link';
import { formatDistanceToNow } from 'date-fns';

import type { PostWithAuthor } from '~/lib/hooks/use-posts';

interface BlogPostCardProps {
  post: PostWithAuthor;
}

export function BlogPostCard({ post }: BlogPostCardProps) {
  const excerpt = post.excerpt || post.body.substring(0, 200).trim();
  const formattedDate = formatDistanceToNow(new Date(post.published_at), {
    addSuffix: true,
  });

  return (
    <article className="rounded-lg border bg-card p-6 shadow-sm transition-shadow hover:shadow-md">
      <Link href={`/posts/${post.slug}`} className="block">
        <h2 className="mb-2 text-2xl font-bold tracking-tight hover:text-primary">
          {post.title}
        </h2>
      </Link>

      <p className="mb-4 text-muted-foreground line-clamp-3">{excerpt}</p>

      <div className="flex items-center justify-between text-sm text-muted-foreground">
        <div className="flex items-center gap-2">
          <span className="font-medium">
            {post.author?.name || post.author?.email || 'Unknown Author'}
          </span>
        </div>
        <time dateTime={post.published_at}>{formattedDate}</time>
      </div>
    </article>
  );
}

