import type { NextConfig } from "next";
import redirectsConfig from "./configs/redirects.json";
import products from "./configs/products.json";

// Old free theme versions -> premium version
const productRedirects = Object.entries(redirectsConfig.products as Record<string, string>)
  .filter(([, to]) => to !== "/products/")
  .map(([slug, to]) => ({ source: `/product/${slug}`, destination: to, permanent: true }));

// Any other old product URL that is not a current theme -> shop (one rule instead of one per product)
const currentSlugs = (products as { Slug: string }[]).map((p) => p.Slug).join("|");
const retiredProductsRedirect = {
  source: `/product/:slug((?!(?:${currentSlugs})/?$).*)`,
  destination: "/products/",
  permanent: true,
};

// Old WordPress pages that were not migrated -> new location
const pageRedirects = Object.entries(redirectsConfig.pages as Record<string, string>).map(([slug, to]) => ({
  source: `/${slug}`,
  destination: to,
  permanent: true,
}));

// Documentation pages lived at the site root in WordPress (e.g. /menus/)
const docRedirects = (redirectsConfig.docs as string[]).map((slug) => ({
  source: `/${slug}`,
  destination: `/documentation/${slug}/`,
  permanent: true,
}));

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // Keep the exact WordPress URL format (/product/<slug>/) for SEO
  trailingSlash: true,
  async redirects() {
    return [
      // WooCommerce archive pages
      { source: "/shop", destination: "/products/", permanent: true },
      { source: "/shop/:path*", destination: "/products/", permanent: true },
      { source: "/product-category/:path*", destination: "/products/", permanent: true },
      { source: "/product-tag/:path*", destination: "/products/", permanent: true },
      { source: "/my-account/:path*", destination: "/", permanent: true },
      // WordPress archives
      { source: "/category/:path*", destination: "/blog/", permanent: true },
      { source: "/tag/:path*", destination: "/blog/", permanent: true },
      { source: "/author/:path*", destination: "/blog/", permanent: true },
      { source: "/blog/page/:n", destination: "/blog/", permanent: true },
      { source: "/page/:n", destination: "/", permanent: true },
      { source: "/feed", destination: "/blog/", permanent: true },
      ...productRedirects,
      retiredProductsRedirect,
      ...pageRedirects,
      ...docRedirects,
    ];
  },
};

export default nextConfig;
