import 'server-only';

import { getSupabaseClientKeys } from '@kit/supabase/get-supabase-client-keys';

export interface GraphQLRequestOptions {
  query: string;
  variables?: Record<string, unknown>;
  headers?: Record<string, string>;
}

export interface GraphQLResponse<T = unknown> {
  data?: T;
  errors?: Array<{
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
  }>;
}

/**
 * Makes a GraphQL request to Supabase's GraphQL endpoint
 */
export async function graphqlRequest<T = unknown>(
  options: GraphQLRequestOptions,
): Promise<GraphQLResponse<T>> {
  const keys = getSupabaseClientKeys();
  const { query, variables, headers = {} } = options;

  const response = await fetch(`${keys.url}/graphql/v1`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      apikey: keys.anonKey,
      ...headers,
    },
    body: JSON.stringify({
      query,
      variables,
    }),
  });

  if (!response.ok) {
    throw new Error(
      `GraphQL request failed: ${response.status} ${response.statusText}`,
    );
  }

  const result = (await response.json()) as GraphQLResponse<T>;

  if (result.errors && result.errors.length > 0) {
    throw new Error(
      `GraphQL errors: ${result.errors.map((e) => e.message).join(', ')}`,
    );
  }

  return result;
}

/**
 * Makes an authenticated GraphQL request using a session token
 */
export async function authenticatedGraphQLRequest<T = unknown>(
  options: GraphQLRequestOptions & { token: string },
): Promise<GraphQLResponse<T>> {
  const { token, ...restOptions } = options;

  return graphqlRequest<T>({
    ...restOptions,
    headers: {
      Authorization: `Bearer ${token}`,
      ...restOptions.headers,
    },
  });
}

