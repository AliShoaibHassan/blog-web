/**
 * GraphQL mutation to create a new blog post
 */
export const CREATE_POST = `
  mutation CreatePost($title: String!, $slug: String!, $body: String!, $author_id: UUID!, $excerpt: String) {
    insertIntopostsCollection(objects: [{
      title: $title
      slug: $slug
      body: $body
      author_id: $author_id
      excerpt: $excerpt
    }]) {
      records {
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
`;

/**
 * GraphQL mutation to check if a slug exists
 */
export const CHECK_SLUG_EXISTS = `
  query CheckSlugExists($slug: String!) {
    postsCollection(filter: { slug: { eq: $slug } }, first: 1) {
      edges {
        node {
          id
          slug
        }
      }
    }
  }
`;

