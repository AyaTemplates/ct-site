import type { MetadataRoute } from "next";
import productsData from "../configs/products.json";
import documentationData from "../configs/documentation-pages.json";
import { getLocalization } from "./utils/getLocalization";
import { getBlogPosts, getContentPages } from "./utils/getContent";

export default function sitemap(): MetadataRoute.Sitemap {
  const base = (getLocalization().siteUrl || "http://localhost:3000").replace(/\/$/, "");
  const now = new Date();

  const staticPages = ["/", "/products/", "/blog/", "/documentation/", "/about/", "/contact/"].map((path) => ({
    url: `${base}${path}`,
    lastModified: now,
  }));

  const products = (productsData as { Slug: string; Enabled: boolean; CatalogVisible: boolean }[])
    .filter((p) => p.Enabled && p.CatalogVisible)
    .map((p) => ({ url: `${base}/product/${p.Slug}/`, lastModified: now }));

  const docs = (documentationData as { slug: string }[]).map((d) => ({
    url: `${base}/documentation/${d.slug}/`,
    lastModified: now,
  }));

  const posts = getBlogPosts().map((p) => ({ url: `${base}/${p.slug}/`, lastModified: new Date(p.modified) }));
  const pages = getContentPages().map((p) => ({ url: `${base}/${p.slug}/`, lastModified: new Date(p.modified) }));

  return [...staticPages, ...products, ...docs, ...posts, ...pages];
}
