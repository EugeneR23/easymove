/**
 * Russian versions of the expert guides in blog.ts, served under /ru/blog.
 *
 * Owner, 2026-12-04: "делай русские версии". Russian-language questions are
 * where AI assistants already name the company first, so the guides that exist
 * in English are given a Russian twin. Each post carries enSlug, its English
 * original, which is how the two pages declare each other in hreflang.
 *
 * Every figure comes from the same sources as the English text (pricing.ts,
 * policies.ts); a policy sentence is pulled from policies.ts, never retyped.
 */
import type { BlogBlock } from './blog';
import { BLOG_POSTS_RU_A } from './blogRuA';
import { BLOG_POSTS_RU_B } from './blogRuB';
import { BLOG_POSTS_RU_C } from './blogRuC';
import { BLOG_POSTS_RU_D } from './blogRuD';

export interface BlogPostRu {
  slug: string;
  /** The English original's slug: the hreflang pair. */
  enSlug: string;
  title: string;
  metaTitle: string;
  metaDescription: string;
  excerpt: string;
  publishedAt: string;
  updatedAt: string;
  author: string;
  readTime: string;
  category: string;
  heroImage: string;
  body: BlogBlock[];
  /** Russian slugs of related Russian posts. */
  related?: string[];
}

export const BLOG_POSTS_RU: BlogPostRu[] = [...BLOG_POSTS_RU_A, ...BLOG_POSTS_RU_B, ...BLOG_POSTS_RU_C, ...BLOG_POSTS_RU_D];

export const getBlogPostRu = (slug: string): BlogPostRu | null =>
  BLOG_POSTS_RU.find((p) => p.slug === slug) ?? null;

/** The Russian twin of an English post, if there is one. */
export const ruSlugFor = (enSlug: string): string | null =>
  BLOG_POSTS_RU.find((p) => p.enSlug === enSlug)?.slug ?? null;
