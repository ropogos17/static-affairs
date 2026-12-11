import type { Dictionary } from "@/app/[locale]/dictionaries";

const stages = ["discuss", "plan", "develop", "deliver"] as const;

export function EngineeringApproach({ approach }: { approach: Dictionary["approach"] }) {
  return (
    <section
      id="approach"
      aria-labelledby="approach-label"
      tabIndex={-1}
      className="scroll-mt-4 border-t border-border-subtle py-10 lg:py-12"
    >
      <p id="approach-label" className="flex items-center gap-3 font-medium text-primary lg:text-lg">
        <span aria-hidden="true" className="h-0.5 w-8 shrink-0 bg-current" />
        {approach.eyebrow}
      </p>
      <h2 className="mt-3 font-bold tracking-[-0.035em] text-balance lg:text-[2.5rem] xl:text-[2.75rem]">
        {approach.heading}
      </h2>
      <ol role="list" className="mt-8 grid gap-x-8 gap-y-7 @min-[38rem]:grid-cols-2 @min-[56rem]:grid-cols-4 xl:gap-x-10">
        {stages.map((stage, index) => {
          const { title, description } = approach.stages[stage];

          return (
            <li key={stage}>
              <span aria-hidden="true" className="block border-b border-border-subtle pb-3 text-3xl leading-tight font-semibold text-primary tabular-nums xl:text-4xl">
                {String(index + 1).padStart(2, "0")}
              </span>
              <h3 className="mt-3 font-bold tracking-tight xl:text-2xl">{title}</h3>
              <p className="mt-2 text-muted-foreground xl:text-lg xl:leading-normal">{description}</p>
            </li>
          );
        })}
      </ol>
      <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 rounded-xl bg-surface-tint px-4 py-4 @min-[38rem]:gap-x-8 @min-[38rem]:px-8 lg:mt-10">
        <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center rounded-xl bg-primary/10 text-primary @min-[38rem]:size-14">
          <svg focusable="false" viewBox="0 0 24 24" className="size-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 9a9.5 9.5 0 0 1 17.5-2L22 9m0-4v4h-4M21 15a9.5 9.5 0 0 1-17.5 2L2 15m0 4v-4h4" />
          </svg>
        </span>
        <div className="min-w-0 flex-[1_1_14rem] @min-[38rem]:border-s @min-[38rem]:border-border-muted @min-[38rem]:ps-8">
          <h3 className="font-bold tracking-tight xl:text-[1.375rem]">{approach.support.title}</h3>
          <p className="mt-1 xl:text-[1.0625rem]">{approach.support.description}</p>
        </div>
      </div>
    </section>
  );
}
