import Image from "next/image";
import Link from "next/link";
import { dictionaries, type Locale } from "@/app/[locale]/dictionaries";
import type { Project } from "../../../content/projects";

export function ProjectGrid({
  locale,
  projects,
  heading: Heading,
  layout = "overview",
}: {
  locale: Locale;
  projects: readonly Project[];
  heading: "h2" | "h3";
  layout?: "overview" | "selected";
}) {
  const { work } = dictionaries[locale];
  const columns = layout === "selected" ? "lg:@min-[56em]:grid-cols-3" : "";
  const imageSizes = layout === "selected"
    ? "(min-width: 90rem) 24rem, (min-width: 64rem) 33vw, (min-width: 44rem) 50vw, 100vw"
    : "(min-width: 90rem) 36rem, (min-width: 44rem) 50vw, 100vw";

  return (
    <ul role="list" className={`grid gap-x-8 gap-y-10 @min-[40em]:grid-cols-2 lg:gap-x-12 lg:gap-y-14 ${columns}`}>
      {projects.map(({ slug, title, category, status, publication, technologies, image }) => (
        <li key={slug} className="flex flex-col border-t border-border-subtle pt-4">
          {(image || publication === "draft") && (
            <div className="relative mb-5 aspect-video rounded-lg bg-surface-muted">
              {image && (
                <Image
                  src={image.src}
                  alt={image.alt[locale]}
                  fill
                  sizes={imageSizes}
                  className="rounded-lg object-contain"
                />
              )}
            </div>
          )}
          <div className="flex flex-wrap justify-between gap-x-4 gap-y-1 text-sm">
            <p className="font-medium text-primary">{category[locale]}</p>
            <p className="text-muted-foreground">{work.status[status]}</p>
          </div>
          <Heading className="mt-2 text-xl font-bold tracking-tight lg:text-2xl">{title}</Heading>
          {technologies && technologies.length > 0 && (
            <p className="mt-2 font-mono text-technical text-muted-foreground">{technologies.join(" · ")}</p>
          )}
          <div className="mt-auto pt-3">
            <Link
              href={`/${locale}/work/${slug}`}
              aria-label={`${work.caseStudy} – ${title}`}
              className="inline-flex min-h-11 items-center gap-2 font-medium"
            >
              {work.caseStudy}
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </li>
      ))}
    </ul>
  );
}
