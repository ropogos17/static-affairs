import type { MetadataRoute } from "next";
import { publicConfig } from "@/config/public";

export default function robots(): MetadataRoute.Robots {
  const origin = publicConfig.indexingOrigin;

  return {
    // Crawlers need access to the page-level noindex directives.
    rules: { userAgent: "*", allow: "/" },
    sitemap: origin ? new URL("/sitemap.xml", origin).href : undefined,
  };
}
