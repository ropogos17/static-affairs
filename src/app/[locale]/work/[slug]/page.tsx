import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { SitePage } from "@/components/ui/site-page";
import { getPublicHttpsUrl } from "@/config/public";
import { getVisibleProjects } from "../../../../../content/projects";
import { getPageMetadata } from "../../../page-metadata";
import { dictionaries, getLocale } from "../../dictionaries";

export function generateStaticParams() {
  return getVisibleProjects().map(({ slug }) => ({ slug }));
}

function getCaseStudy(slug: string) {
  const project = getVisibleProjects().find((entry) => entry.slug === slug);
  if (!project) notFound();
  return project;
}

export async function generateMetadata({ params }: PageProps<"/[locale]/work/[slug]">): Promise<Metadata> {
  const { slug } = await params;
  const project = getCaseStudy(slug);
  const locale = await getLocale();
  const { work } = dictionaries[locale];

  return getPageMetadata({
    locale,
    title: `${project.title} | ${work.title} | Static Affairs`,
    description: project.description?.[locale] ?? `${project.category[locale]} · ${work.status[project.status]}`,
    indexablePath: project.publication === "published" ? `/work/${slug}` : undefined,
  });
}

export default async function CaseStudyPage({ params }: PageProps<"/[locale]/work/[slug]">) {
  const { slug } = await params;
  const { title, category, status, technologies, description, image, links } = getCaseStudy(slug);
  const locale = await getLocale();
  const { work } = dictionaries[locale];
  const externalLinks = (links ?? []).flatMap(({ href, label }) => {
    const url = getPublicHttpsUrl(href);
    return url ? [{ href: url.href, label }] : [];
  });

  return (
    <SitePage locale={locale} pagePath={`/work/${slug}`}>
      <div className="page-container py-14 wrap-anywhere lg:py-24 [&:lang(de)]:hyphens-auto">
        <article className="max-w-[72ch]">
          <Link href={`/${locale}/work`} className="mb-6 inline-flex min-h-11 items-center gap-2 font-medium">
            <span aria-hidden="true">←</span>
            {work.backToWork}
          </Link>
          <h1 className="font-bold tracking-[-0.035em]">{title}</h1>
          <p className="mt-3 flex flex-wrap gap-x-5 gap-y-1">
            <span className="font-medium text-primary">{category[locale]}</span>
            <span className="text-muted-foreground">{work.status[status]}</span>
          </p>
          {description && <p className="mt-6">{description[locale]}</p>}
          {technologies && technologies.length > 0 && (
            <dl className="mt-6 border-t border-border-subtle pt-4">
              <dt className="font-medium">{work.technologies}</dt>
              <dd className="mt-1 font-mono text-technical text-muted-foreground">{technologies.join(" · ")}</dd>
            </dl>
          )}
          {image && (
            <Image
              src={image.src}
              alt={image.alt[locale]}
              width={image.width}
              height={image.height}
              sizes="(min-width: 48rem) 46rem, 100vw"
              className="mt-8 h-auto w-full rounded-lg"
            />
          )}
          {externalLinks.length > 0 && (
            <ul role="list" className="mt-6 flex flex-wrap gap-x-6 gap-y-2">
              {externalLinks.map(({ href, label }) => (
                <li key={href}>
                  <a href={href} className="inline-flex min-h-11 items-center font-medium">{label[locale]}</a>
                </li>
              ))}
            </ul>
          )}
        </article>
      </div>
    </SitePage>
  );
}
