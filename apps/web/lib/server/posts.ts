import 'server-only';

import { getSupabaseServerAdminClient } from '@kit/supabase/server-admin-client';
import { getSupabaseServerClient } from '@kit/supabase/server-client';
import type { Post, PostWithAuthor } from '~/lib/hooks/use-posts';

export interface PaginatedPostsResponse {
  posts: PostWithAuthor[];
  total: number;
  totalPages: number;
  hasMore: boolean;
}

const POSTS_PER_PAGE = 5;

/**
 * Server-side function to fetch paginated blog posts with author information
 */
export async function getPaginatedPosts(
  page: number = 1,
  limit: number = POSTS_PER_PAGE,
): Promise<PaginatedPostsResponse> {
  try {
    const client = getSupabaseServerClient();
    const offset = (page - 1) * limit;

    // Fetch posts with pagination
    const response = await client
      .from('posts')
      .select('*', { count: 'exact' })
      .order('published_at', { ascending: false })
      .range(offset, offset + limit - 1);

    const { data: posts, error: postsError, count } = response;

    if (postsError) {
      // Log the full error object to see what we're dealing with
      try {
        // Try JSON stringify to see the full error
        const errorStr = JSON.stringify(postsError, null, 2);
        console.error('Error fetching posts (JSON):', errorStr);
      } catch {
        // If JSON.stringify fails, try other methods
        console.error('Error fetching posts (raw):', postsError);
        console.error('Error toString:', postsError?.toString());
      }
      
      // Log error properties
      if (postsError && typeof postsError === 'object') {
        console.error('Error properties:', {
          code: (postsError as any).code,
          message: (postsError as any).message,
          details: (postsError as any).details,
          hint: (postsError as any).hint,
        });
      }
      
      // Return empty result instead of throwing
      return { posts: [], total: 0, totalPages: 0, hasMore: false };
    }

    if (!posts || posts.length === 0) {
      return { posts: [], total: count || 0, totalPages: 0, hasMore: false };
    }

    // Get unique author IDs
    const authorIds = [...new Set(posts.map((post) => post.author_id))];

    // Fetch author information
    // If no author IDs, skip the query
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
        // OAuth users might not have accounts table entries yet
        try {
          const errorStr = JSON.stringify(authorsError, null, 2);
          console.warn('Error fetching authors (JSON):', errorStr);
        } catch {
          console.warn('Error fetching authors (raw):', authorsError);
        }
      } else {
        authors = authorsData || [];
      }
    }

    // Create a map of author ID to author data
    const authorsMap = new Map(
      authors.map((author) => [author.id, author]),
    );

    // For missing authors (OAuth users without accounts), fetch from auth.users
    const missingAuthorIds = authorIds.filter((id) => !authorsMap.has(id));

    if (missingAuthorIds.length > 0) {
      try {
        const adminClient = getSupabaseServerAdminClient();

        // Fetch missing authors from auth.users
        for (const userId of missingAuthorIds) {
          try {
            const { data: userData, error: userError } =
              await adminClient.auth.admin.getUserById(userId);

            if (userData?.user && !userError) {
              const user = userData.user;
              authorsMap.set(userId, {
                id: user.id,
                name:
                  user.user_metadata?.full_name ||
                  user.user_metadata?.name ||
                  user.email?.split('@')[0] ||
                  null,
                email: user.email || null,
                picture_url:
                  user.user_metadata?.avatar_url ||
                  user.user_metadata?.picture ||
                  null,
              });
            }
          } catch (error) {
            // Skip this user if we can't fetch them
            console.warn(`Could not fetch user ${userId} from auth.users:`, error);
          }
        }
      } catch (error) {
        // If we can't access auth.users, that's okay
        console.warn('Could not fetch missing authors from auth.users:', error);
      }
    }

    // Combine posts with author information
    const postsWithAuthors: PostWithAuthor[] = posts.map((post) => ({
      ...post,
      author: authorsMap.get(post.author_id) || null,
    }));

    const total = count || 0;
    const totalPages = Math.ceil(total / limit);

    return {
      posts: postsWithAuthors,
      total,
      totalPages,
      hasMore: total > offset + limit,
    };
  } catch (error) {
    console.error('Unexpected error in getPaginatedPosts:', error);
    // Return empty result on unexpected errors
    return { posts: [], total: 0, totalPages: 0, hasMore: false };
  }
}

/**
 * Server-side function to fetch a single post by slug with author information
 */
export async function getPostBySlug(
  slug: string,
): Promise<PostWithAuthor | null> {
  try {
    const client = getSupabaseServerClient();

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
      console.error('Error fetching post by slug:', {
        code: postError.code,
        message: postError.message,
        details: postError.details,
        hint: postError.hint,
        slug,
      });
      // Return null instead of throwing
      return null;
    }

    if (!post) {
      return null;
    }

    // Fetch author information - try accounts table first, then auth.users
    let author: {
      id: string;
      name: string | null;
      email: string | null;
      picture_url: string | null;
    } | null = null;

    // First try to get from accounts table
    const { data: accountData, error: accountError } = await client
      .from('accounts')
      .select('id, name, email, picture_url')
      .eq('id', post.author_id)
      .maybeSingle();

    if (accountData) {
      author = accountData;
    } else {
      // If account doesn't exist (OAuth users), fetch from auth.users using admin client
      try {
        const adminClient = getSupabaseServerAdminClient();
        const { data: userData, error: userError } =
          await adminClient.auth.admin.getUserById(post.author_id);

        if (userData?.user && !userError) {
          const user = userData.user;
          author = {
            id: user.id,
            name:
              user.user_metadata?.full_name ||
              user.user_metadata?.name ||
              user.email?.split('@')[0] ||
              null,
            email: user.email || null,
            picture_url:
              user.user_metadata?.avatar_url ||
              user.user_metadata?.picture ||
              null,
          };
        }
      } catch (error) {
        // If we can't access auth.users (no admin access), that's okay
        // The post will display without author info
        console.warn('Could not fetch user from auth.users:', error);
      }
    }

    return {
      ...post,
      author,
    };
  } catch (error) {
    console.error('Unexpected error in getPostBySlug:', error);
    return null;
  }
}

