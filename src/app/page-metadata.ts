import type { Metadata } from "next";
import { publicConfig } from "@/config/public";
import { locales, type Locale } from "./locales";

const openGraphLocales: Record<Locale, string> = { en: "en_US", de: "de_DE" };

export function getLocalizedUrls(origin: string, path: string): Record<Locale, string> {
  return Object.fromEntries(
    locales.map((locale) => [locale, new URL(`/${locale}${path}`, origin).href]),
  ) as Record<Locale, string>;
}

export function getPageMetadata({
  locale,
  title,
  description,
  indexablePath,
}: {
  locale: Locale;
  title: string;
  description: string;
  indexablePath?: string;
}): Metadata {
  const origin = publicConfig.indexingOrigin;
  const languages = origin && indexablePath !== undefined
    ? getLocalizedUrls(origin, indexablePath)
    : undefined;
  const canonical = languages?.[locale];

  return {
    title,
    description,
    robots: { index: Boolean(canonical), follow: true },
    alternates: languages && { canonical, languages },
    openGraph: {
      title,
      description,
      siteName: "Static Affairs",
      type: "website",
      locale: openGraphLocales[locale],
      alternateLocale: locales.filter((other) => other !== locale).map((other) => openGraphLocales[other]),
      url: canonical,
    },
    twitter: { card: "summary", title, description },
  };
}
