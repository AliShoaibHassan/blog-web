'use client';

import { useQuery } from '@tanstack/react-query';

import { useSupabase } from '@kit/supabase/hooks/use-supabase';

export interface Post {
  id: string;
  title: string;
  slug: string;
  excerpt: string | null;
  body: string;
  author_id: string;
  published_at: string;
  created_at: string;
  updated_at: string;
}

export interface PostWithAuthor extends Post {
  author: {
    id: string;
    name: string | null;
    email: string | null;
    picture_url: string | null;
  } | null;
}

export interface PaginatedPostsResponse {
  posts: PostWithAuthor[];
  total: number;
  hasMore: boolean;
}

const POSTS_PER_PAGE = 5;

/**
 * Fetches paginated blog posts with author information
 */
export function usePaginatedPosts(page: number = 1, limit: number = POSTS_PER_PAGE) {
  const client = useSupabase();
  const offset = (page - 1) * limit;

  return useQuery({
    queryKey: ['posts', 'paginated', page, limit],
    queryFn: async (): Promise<PaginatedPostsResponse> => {
      // First, fetch posts with pagination
      const { data: posts, error: postsError, count } = await client
        .from('posts')
        .select('*', { count: 'exact' })
        .order('published_at', { ascending: false })
        .range(offset, offset + limit - 1);

      if (postsError) {
        throw postsError;
      }

      if (!posts || posts.length === 0) {
        return { posts: [], total: count || 0, hasMore: false };
      }

      // Get unique author IDs
      const authorIds = [...new Set(posts.map((post) => post.author_id))];

      // Fetch author information - handle missing accounts gracefully
      let authors: Array<{
        id: string;
        name: string | null;
        email: string | null;
        picture_url: string | null;
      }> = [];

      if (authorIds.length > 0) {
        const { data: authorsData, error: authorsError } = await client
          .from('accounts')
          .select('id, name, email, picture_url')
          .in('id', authorIds);

        if (authorsError) {
          // Log error but don't throw - we can still show posts without author info
          console.warn('Error fetching authors:', authorsError);
        } else {
          authors = authorsData || [];
        }
      }

      // Create a map of author ID to author data
      const authorsMap = new Map(
        authors.map((author) => [author.id, author]),
      );

      // Combine posts with author information
      const postsWithAuthors: PostWithAuthor[] = posts.map((post) => ({
        ...post,
        author: authorsMap.get(post.author_id) || null,
      }));

      return {
        posts: postsWithAuthors,
        total: count || 0,
        hasMore: (count || 0) > offset + limit,
      };
    },
    staleTime: 60 * 1000, // Cache for 1 minute
  });
}

/**
 * Fetches a single post by slug with author information
 */
export function usePostBySlug(slug: string) {
  const client = useSupabase();

  return useQuery({
    queryKey: ['posts', 'slug', slug],
    queryFn: async (): Promise<PostWithAuthor | null> => {
      const { data: post, error: postError } = await client
        .from('posts')
        .select('*')
        .eq('slug', slug)
        .single();

      if (postError) {
        if (postError.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        throw postError;
      }

      if (!post) {
        return null;
      }

      // Fetch author information - use maybeSingle() to handle missing accounts gracefully
      const { data: author, error: authorError } = await client
        .from('accounts')
        .select('id, name, email, picture_url')
        .eq('id', post.author_id)
        .maybeSingle();

      if (authorError && authorError.code !== 'PGRST116') {
        // Log error but don't throw - we can still show the post
        console.warn('Error fetching author for post:', authorError);
      }

      return {
        ...post,
        author: author || null,
      };
    },
    enabled: !!slug,
    staleTime: 60 * 1000, // Cache for 1 minute
  });
}

/**
 * Fetches a single post by ID with author information
 */
export function usePostById(id: string) {
  const client = useSupabase();

  return useQuery({
    queryKey: ['posts', 'id', id],
    queryFn: async (): Promise<PostWithAuthor | null> => {
      const { data: post, error: postError } = await client
        .from('posts')
        .select('*')
        .eq('id', id)
        .single();

      if (postError) {
        if (postError.code === 'PGRST116') {
          // No rows returned
          return null;
        }
        throw postError;
      }

      if (!post) {
        return null;
      }

      // Fetch author information - use maybeSingle() to handle missing accounts gracefully
      const { data: author, error: authorError } = await client
        .from('accounts')
        .select('id, name, email, picture_url')
        .eq('id', post.author_id)
        .maybeSingle();

      if (authorError && authorError.code !== 'PGRST116') {
        // Log error but don't throw - we can still show the post
        console.warn('Error fetching author for post:', authorError);
      }

      return {
        ...post,
        author: author || null,
      };
    },
    enabled: !!id,
    staleTime: 60 * 1000, // Cache for 1 minute
  });
}

