'use client';

import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { useSupabase } from '@kit/supabase/hooks/use-supabase';

/**
 * Hook for deleting a blog post
 */
export function useDeletePost() {
  const client = useSupabase();
  const queryClient = useQueryClient();
  const router = useRouter();

  return useMutation({
    mutationFn: async (postId: string): Promise<void> => {
      // Get current user to verify ownership
      const {
        data: { user },
        error: userError,
      } = await client.auth.getUser();

      if (userError || !user) {
        throw new Error('User must be authenticated to delete a post');
      }

      // Delete the post (RLS will ensure only the author can delete)
      const { error: deleteError } = await client
        .from('posts')
        .delete()
        .eq('id', postId)
        .eq('author_id', user.id); // Double check ownership

      if (deleteError) {
        throw deleteError;
      }
    },
    onSuccess: () => {
      // Invalidate and refetch posts queries
      queryClient.invalidateQueries({ queryKey: ['posts'] });
      
      // Redirect to homepage after successful deletion
      router.push('/');
    },
  });
}

