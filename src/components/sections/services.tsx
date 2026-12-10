import type { Dictionary } from "@/app/[locale]/dictionaries";

const serviceIcons = [
  { id: "web", path: "M5 4h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm7 14v4m-4 0h8" },
  { id: "automation", path: "m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5M3 16l9 5 9-5" },
  { id: "backend", path: "M5 4h14a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2ZM3 12h18M17 8h.1m-.1 8h.1" },
] as const;

export function Services({ services }: { services: Dictionary["services"] }) {
  return (
    <section
      id="services"
      aria-labelledby="services-label"
      tabIndex={-1}
      className="scroll-mt-4 border-t border-border-subtle pt-10 pb-16 lg:pt-12 lg:pb-18"
    >
      <p id="services-label" className="font-medium text-primary lg:text-lg">{services.title}</p>
      <h2 className="mt-3 font-bold tracking-[-0.035em] text-balance lg:text-[2.5rem] xl:text-[2.75rem]">{services.heading}</h2>
      <ul role="list" className="mt-8 grid gap-7 lg:mt-10 lg:grid-cols-3 lg:gap-x-8 xl:gap-x-10">
        {serviceIcons.map(({ id, path }) => {
          const { title, description } = services.items[id];
          return (
            <li key={id} className="grid grid-cols-[auto_minmax(0,1fr)] items-start gap-3 min-[22rem]:gap-4 xl:gap-6">
              <span aria-hidden="true" className="grid size-12 place-items-center rounded-xl bg-surface-tint text-primary max-[22rem]:size-10 xl:size-15">
                <svg focusable="false" viewBox="0 0 24 24" className="size-7 xl:size-8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round">
                  <path d={path} />
                </svg>
              </span>
              <div className="pt-1 xl:pt-2">
                <h3 className="font-bold tracking-tight xl:text-[1.375rem]">{title}</h3>
                <p className="mt-2 max-w-prose text-muted-foreground xl:mt-3 xl:text-[1.0625rem]">{description}</p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
