import type { Dictionary } from "@/app/[locale]/dictionaries";
import { HeroMotif } from "./hero-motif";

function ActionArrow() {
  return (
    <svg aria-hidden="true" focusable="false" viewBox="0 0 24 24" className="size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
      <path d="M4 12h15m-6-6 6 6-6 6" />
    </svg>
  );
}

export function HomeHero({ hero }: { hero: Dictionary["hero"] }) {
  return (
    <div className="grid items-center gap-4 pt-12 pb-8 md:grid-cols-[minmax(0,3fr)_minmax(0,2fr)] md:gap-8 md:pb-12 lg:pt-18 lg:pb-13">
      <div>
        <p className="flex items-start gap-3 text-sm font-medium text-pretty text-primary md:text-base lg:gap-5 lg:text-lg">
          <span aria-hidden="true" className="mt-[0.7em] w-6 shrink-0 border-t-2 border-current lg:w-11" />
          {hero.eyebrow}
        </p>
        <h1 className="mt-5 text-[2.125rem]/[1.05] font-bold tracking-[-0.045em] hyphens-none max-[23rem]:[&:lang(de)]:text-[1.875rem] min-[24rem]:text-[2.375rem] md:text-[3rem] lg:mt-6 lg:text-[3.5rem] xl:text-[4rem]">
          {hero.title}
        </h1>
        <p className="mt-5 max-w-[57ch] text-base/relaxed text-pretty text-muted-foreground lg:text-xl/relaxed">
          {hero.description}
        </p>
        <div className="mt-6 flex flex-wrap items-center gap-x-5 gap-y-1 lg:gap-x-9">
          <a
            href="#contact"
            className="inline-flex min-h-12 max-w-full items-center gap-3 rounded-lg bg-primary px-4 py-2 font-semibold text-primary-foreground no-underline hover:bg-primary-hover hover:text-primary-foreground active:bg-primary-hover active:text-primary-foreground lg:min-h-13 lg:px-6 lg:text-lg"
          >
            <span>{hero.contactLink}</span>
            <ActionArrow />
          </a>
          <a
            href="#services"
            className="inline-flex min-h-12 max-w-full items-center gap-3 rounded-lg font-semibold no-underline lg:min-h-13 lg:text-lg"
          >
            <span className="underline underline-offset-[0.3em]">{hero.servicesLink}</span>
            <ActionArrow />
          </a>
        </div>
      </div>
      <HeroMotif />
    </div>
  );
}
