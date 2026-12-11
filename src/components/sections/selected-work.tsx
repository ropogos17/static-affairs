import Link from "next/link";
import { dictionaries, type Locale } from "@/app/[locale]/dictionaries";
import { ProjectGrid } from "@/components/ui/project-grid";
import { getVisibleProjects } from "../../../content/projects";

export function SelectedWork({ locale }: { locale: Locale }) {
  const projects = getVisibleProjects().slice(0, 3);
  if (projects.length === 0) return null;

  const { work } = dictionaries[locale];

  return (
    <section
      id="work"
      aria-labelledby="selected-work-title"
      tabIndex={-1}
      className="scroll-mt-4 border-t border-border-subtle pt-10 pb-16 lg:pt-12 lg:pb-18"
    >
      <div className="mb-6 flex flex-wrap items-baseline justify-between gap-x-8 lg:mb-8">
        <h2 id="selected-work-title" className="font-bold tracking-[-0.035em] lg:text-[2.5rem] xl:text-[2.75rem]">
          {work.selectedTitle}
        </h2>
        <Link href={`/${locale}/work`} className="inline-flex min-h-11 items-center font-medium">
          {work.allProjects}
        </Link>
      </div>
      <ProjectGrid locale={locale} projects={projects} heading="h3" layout="selected" />
    </section>
  );
}
