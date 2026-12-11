import { dictionaries, type Locale } from "@/app/[locale]/dictionaries";

const sections = ["services", "approach", "about", "contact"] as const;

export function getSectionLinks(locale: Locale) {
  return sections.map((section) => ({
    href: `/${locale}#${section}`,
    title: dictionaries[locale][section].title,
  }));
}
