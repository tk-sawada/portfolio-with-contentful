import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/env";
import { toAbsoluteSiteUrl } from "@/lib/seo";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: toAbsoluteSiteUrl("/sitemap.xml"),
    host: getSiteUrl().origin,
  };
}
