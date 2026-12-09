import seo from "../../configs/seo-noindex.json";

// Pages hidden from search engines (thin or duplicated across the sister sites).
// They stay reachable for visitors; they are only noindexed and left out of the sitemap.
const noindexSlugs = new Set<string>(seo.slugs);

export const NOINDEX = { index: false, follow: true } as const;

export const isNoindexSlug = (slug: string) => noindexSlugs.has(slug);

export const isDocumentationNoindex = () => seo.noindexDocumentation === true;
