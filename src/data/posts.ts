export type BlogPost = {
  slug: string;
  title: string;
  description: string;
  date: string;
  published: boolean;
  body: string[];
};

/**
 * Studio notes. Keep this list honest: only publish something Ahsan actually wrote.
 * An empty published list is correct until that happens — the blog renders an empty state.
 */
export const POSTS: BlogPost[] = [];

export function publishedPosts() {
  return POSTS.filter((p) => p.published).sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getPost(slug: string) {
  return publishedPosts().find((p) => p.slug === slug) ?? null;
}
