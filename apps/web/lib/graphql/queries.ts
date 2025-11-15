/**
 * GraphQL query to fetch paginated blog posts with author information
 */
export const GET_PAGINATED_POSTS = `
  query GetPaginatedPosts($limit: Int!, $offset: Int!) {
    postsCollection(
      limit: $limit
      offset: $offset
      orderBy: [{ published_at: DescNullsLast }]
    ) {
      edges {
        node {
          id
          title
          slug
          excerpt
          body
          published_at
          created_at
          author_id
        }
      }
      pageInfo {
        hasNextPage
        hasPreviousPage
        startCursor
        endCursor
      }
    }
  }
`;

/**
 * GraphQL query to fetch a single post by slug with author information
 */
export const GET_POST_BY_SLUG = `
  query GetPostBySlug($slug: String!) {
    postsCollection(filter: { slug: { eq: $slug } }, first: 1) {
      edges {
        node {
          id
          title
          slug
          excerpt
          body
          published_at
          created_at
          author_id
        }
      }
    }
  }
`;

/**
 * GraphQL query to fetch a single post by ID with author information
 */
export const GET_POST_BY_ID = `
  query GetPostById($id: UUID!) {
    postsCollection(filter: { id: { eq: $id } }, first: 1) {
      edges {
        node {
          id
          title
          slug
          excerpt
          body
          published_at
          created_at
          author_id
        }
      }
    }
  }
`;

/**
 * GraphQL query to fetch author information by user ID
 */
export const GET_AUTHOR_BY_ID = `
  query GetAuthorById($id: UUID!) {
    accountsCollection(filter: { id: { eq: $id } }, first: 1) {
      edges {
        node {
          id
          name
          email
          picture_url
        }
      }
    }
  }
`;

