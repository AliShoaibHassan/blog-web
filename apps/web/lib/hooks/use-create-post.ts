'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { useSupabase } from '@kit/supabase/hooks/use-supabase';
import type { PostWithAuthor } from './use-posts';
import { generateSlug, generateUniqueSlug } from '~/lib/utils/slug';

export interface CreatePostInput {
  title: string;
  body: string;
  excerpt?: string | null;
}

/**
 * Hook for creating a new blog post with optimistic updates
 */
export function useCreatePost() {
  const client = useSupabase();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (input: CreatePostInput): Promise<PostWithAuthor> => {
      // Get current user
      const {
        data: { user },
        error: userError,
      } = await client.auth.getUser();

      if (userError || !user) {
        throw new Error('User must be authenticated to create a post');
      }

      // Generate slug from title
      const baseSlug = generateSlug(input.title);

      // Check if slug exists and generate unique slug if needed
      const slug = await generateUniqueSlug(baseSlug, async (slugToCheck) => {
        const { data, error } = await client
          .from('posts')
          .select('id')
          .eq('slug', slugToCheck)
          .limit(1);

        // If error occurs (not just no rows), throw it
        if (error && error.code !== 'PGRST116') {
          throw error;
        }

        // If data exists, slug is taken
        return !!(data && data.length > 0);
      });

      // Generate excerpt from body if not provided (first 200 characters)
      const excerpt =
        input.excerpt || input.body.substring(0, 200).replace(/\s+/g, ' ').trim();

      // Create the post
      const { data: post, error: postError } = await client
        .from('posts')
        .insert({
          title: input.title,
          slug,
          body: input.body,
          excerpt,
          author_id: user.id,
        })
        .select()
        .single();

      if (postError) {
        throw postError;
      }

      if (!post) {
        throw new Error('Failed to create post');
      }

      // Fetch author information from accounts table
      // If account doesn't exist, use user metadata instead
      let author = null;
      
      try {
        const { data: authorData, error: authorError } = await client
          .from('accounts')
          .select('id, name, email, picture_url')
          .eq('id', user.id)
          .maybeSingle(); // Use maybeSingle() instead of single() - returns null if no row

        if (authorError && authorError.code !== 'PGRST116') {
          // Log error but don't throw - we can still create the post
          console.warn('Error fetching author account:', authorError);
        }

        // If account exists, use it; otherwise create author info from user metadata
        if (authorData) {
          author = authorData;
        } else {
          // Account doesn't exist yet, use user metadata
          author = {
            id: user.id,
            name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Unknown',
            email: user.email || null,
            picture_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
          };
        }
      } catch (error) {
        // If accounts table doesn't exist or query fails, use user metadata
        console.warn('Failed to fetch author account, using user metadata:', error);
        author = {
          id: user.id,
          name: user.user_metadata?.full_name || user.user_metadata?.name || user.email?.split('@')[0] || 'Unknown',
          email: user.email || null,
          picture_url: user.user_metadata?.avatar_url || user.user_metadata?.picture || null,
        };
      }

      return {
        ...post,
        author,
      };
    },
    onMutate: async (newPost) => {
      // Cancel any outgoing refetches
      await queryClient.cancelQueries({ queryKey: ['posts'] });

      // Snapshot the previous value
      const previousPosts = queryClient.getQueryData(['posts', 'paginated', 1, 5]);

      // Optimistically update the cache with a temporary post
      // Note: We'll add it to the first page
      if (previousPosts) {
        const previousData = previousPosts as {
          posts: PostWithAuthor[];
          total: number;
          hasMore: boolean;
        };

        // Get current user for author info
        const {
          data: { user },
        } = await client.auth.getUser();

        const optimisticPost: PostWithAuthor = {
          id: `temp-${Date.now()}`,
          title: newPost.title,
          slug: generateSlug(newPost.title),
          excerpt: newPost.excerpt || newPost.body.substring(0, 200).trim(),
          body: newPost.body,
          author_id: user?.id || '',
          published_at: new Date().toISOString(),
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
          author: user
            ? {
                id: user.id,
                name: user.user_metadata?.full_name || null,
                email: user.email || null,
                picture_url: user.user_metadata?.avatar_url || null,
              }
            : null,
        };

        queryClient.setQueryData(['posts', 'paginated', 1, 5], {
          ...previousData,
          posts: [optimisticPost, ...previousData.posts],
          total: previousData.total + 1,
        });
      }

      return { previousPosts };
    },
    onError: (error, newPost, context) => {
      // Rollback on error
      if (context?.previousPosts) {
        queryClient.setQueryData(['posts', 'paginated', 1, 5], context.previousPosts);
      }
    },
    onSuccess: (data) => {
      // Invalidate and refetch posts queries
      queryClient.invalidateQueries({ queryKey: ['posts'] });

      // Redirect to the new post
      router.push(`/posts/${data.slug}`);
    },
  });
}

