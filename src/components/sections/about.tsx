import type { Dictionary } from "@/app/[locale]/dictionaries";

const detailKeys = ["location", "collaboration", "languages", "education"] as const;
const technologies = "TypeScript · React · Next.js · Python · SQL";

export function About({ about }: { about: Dictionary["about"] }) {
  return (
    <section
      id="about"
      aria-labelledby="about-label"
      tabIndex={-1}
      className="scroll-mt-4 border-t border-border-subtle py-10 lg:py-12"
    >
      <p id="about-label" className="flex items-center gap-3 font-medium text-primary lg:text-lg">
        <span aria-hidden="true" className="h-0.5 w-8 shrink-0 bg-current" />
        {about.title}
      </p>
      <h2 className="mt-3 font-bold tracking-[-0.035em] text-balance lg:text-[2.5rem] xl:text-[2.75rem]">
        {about.heading}
      </h2>
      <div className="mt-8 grid items-start gap-x-12 gap-y-6 @min-[56rem]:grid-cols-[minmax(0,0.94fr)_minmax(0,1.06fr)] xl:gap-x-16">
        <div>
          <h3 className="text-2xl leading-tight font-bold tracking-tight xl:text-3xl">Imre Palóczi</h3>
          <p className="mt-3 max-w-prose text-muted-foreground xl:text-lg">{about.description}</p>
        </div>
        <dl className="divide-y divide-border-subtle">
          {detailKeys.map((key) => {
            const { label, value } = about.details[key];

            return (
              <div key={key} className="grid items-baseline gap-x-4 gap-y-1 py-2 first:pt-0 last:pb-0 @min-[32rem]:grid-cols-[8.5rem_minmax(0,1fr)] @min-[68rem]:grid-cols-[10rem_minmax(0,1fr)]">
                <dt className="text-technical font-semibold tracking-wide text-primary uppercase">{label}</dt>
                <dd className="xl:text-[1.0625rem]">{value}</dd>
              </div>
            );
          })}
        </dl>
      </div>
      <div className="mt-8 flex flex-wrap items-baseline gap-x-6 gap-y-2 border-t border-border-subtle pt-4 xl:text-[1.0625rem]">
        <h3 className="[font-size:inherit] leading-normal font-semibold text-primary @min-[38rem]:border-e @min-[38rem]:border-border-muted @min-[38rem]:pe-6">
          {about.technologies}
        </h3>
        <p>{technologies}</p>
      </div>
    </section>
  );
}
