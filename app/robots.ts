import type { MetadataRoute } from "next";
import { getLocalization } from "./utils/getLocalization";

export default function robots(): MetadataRoute.Robots {
  const base = (getLocalization().siteUrl || "http://localhost:3000").replace(/\/$/, "");
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/api/", "/cart/", "/checkout/", "/ordersummary/"] }],
    sitemap: `${base}/sitemap.xml`,
  };
}
