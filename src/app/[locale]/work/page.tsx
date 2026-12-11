import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ProjectGrid } from "@/components/ui/project-grid";
import { SitePage } from "@/components/ui/site-page";
import { getPublishedProjects, getVisibleProjects } from "../../../../content/projects";
import { getPageMetadata } from "../../page-metadata";
import { dictionaries, getLocale } from "../dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { work } = dictionaries[locale];

  return getPageMetadata({
    locale,
    title: `${work.title} | Static Affairs`,
    description: work.description,
    indexablePath: getPublishedProjects().length > 0 ? "/work" : undefined,
  });
}

export default async function WorkPage() {
  const projects = getVisibleProjects();
  if (projects.length === 0) notFound();

  const locale = await getLocale();
  const { work } = dictionaries[locale];

  return (
    <SitePage locale={locale} pagePath="/work">
      <div className="page-container @container py-14 wrap-anywhere lg:py-24 [&:lang(de)]:hyphens-auto">
        <h1 className="mb-8 font-bold tracking-[-0.035em] lg:mb-12">{work.title}</h1>
        <ProjectGrid locale={locale} projects={projects} heading="h2" />
      </div>
    </SitePage>
  );
}
