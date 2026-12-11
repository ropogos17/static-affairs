import { dictionaries, type Locale } from "@/app/[locale]/dictionaries";
import { getVisibleProjects } from "../../../content/projects";

const sections = ["services", "work", "approach", "about", "contact"] as const;

export function getSectionLinks(locale: Locale) {
  const hasWork = getVisibleProjects().length > 0;

  return sections
    .filter((section) => section !== "work" || hasWork)
    .map((section) => ({
      href: section === "work" ? `/${locale}/work` : `/${locale}#${section}`,
      title: dictionaries[locale][section].title,
    }));
}
