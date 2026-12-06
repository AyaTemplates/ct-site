import blogPostsData from "../../configs/blog-posts.json";
import pagesData from "../../configs/pages.json";

// Blog posts and content pages migrated from the WordPress site.
// Both are served at the site root (/<slug>/), exactly like the old WordPress permalinks.

export interface BlogPost {
  slug: string;
  title: string;
  date: string;
  modified: string;
  categories: string[];
  featuredImage: string;
  excerpt: string;
  content: string;
}

export interface ContentPage {
  slug: string;
  title: string;
  date: string;
  modified: string;
  featuredImage: string;
  description: string;
  content: string;
}

export function getBlogPosts(): BlogPost[] {
  return [...(blogPostsData as BlogPost[])].sort((a, b) => (a.date < b.date ? 1 : -1));
}

export function getBlogPostBySlug(slug: string): BlogPost | undefined {
  return (blogPostsData as BlogPost[]).find((p) => p.slug === slug);
}

export function getContentPages(): ContentPage[] {
  return pagesData as ContentPage[];
}

export function getContentPageBySlug(slug: string): ContentPage | undefined {
  return (pagesData as ContentPage[]).find((p) => p.slug === slug);
}

export function formatDate(iso: string): string {
  return new Date(iso).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
  });
}
