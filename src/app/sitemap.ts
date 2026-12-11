import type { MetadataRoute } from "next";
import { publicConfig } from "@/config/public";
import { getPublishedProjects } from "../../content/projects";
import { locales } from "./locales";
import { getLocalizedUrls } from "./page-metadata";

export default function sitemap(): MetadataRoute.Sitemap {
  const origin = publicConfig.indexingOrigin;
  if (!origin) return [];

  const projects = getPublishedProjects();
  const paths = [""];
  if (projects.length > 0) {
    paths.push("/work", ...projects.map(({ slug }) => `/work/${slug}`));
  }

  return paths.flatMap((path) => {
    const languages = getLocalizedUrls(origin, path);
    return locales.map((locale) => ({
      url: languages[locale],
      alternates: { languages },
    }));
  });
}
