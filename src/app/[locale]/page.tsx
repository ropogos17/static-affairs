import type { Metadata } from "next";
import { dictionaries, getLocale } from "./dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const { homeDescription } = dictionaries[await getLocale()];

  return {
    title: `Static Affairs | ${homeDescription}`,
    description: homeDescription,
  };
}

export default async function Home() {
  const { homeDescription, services, about, contact } = dictionaries[await getLocale()];

  return (
    <div className="page-container wrap-anywhere [&:lang(de)]:hyphens-auto">
      <div className="py-[56px] lg:py-[96px]">
        <h1>Static Affairs</h1>
        <p className="mt-4 max-w-prose text-lg/relaxed text-muted-foreground hyphens-auto">
          {homeDescription}
        </p>
      </div>
      <section
        id="services"
        aria-labelledby="services-title"
        tabIndex={-1}
        className="scroll-mt-4 border-t border-border-subtle py-14 lg:py-24"
      >
        <h2 id="services-title">{services.title}</h2>
        <ul className="mt-8 grid gap-8 md:grid-cols-3">
          {services.items.map(({ title, description }) => (
            <li key={title}>
              <h3>{title}</h3>
              <p className="mt-2 max-w-prose text-muted-foreground">{description}</p>
            </li>
          ))}
        </ul>
      </section>
      <section
        id="about"
        aria-labelledby="about-title"
        tabIndex={-1}
        className="scroll-mt-4 border-t border-border-subtle py-14 lg:py-24"
      >
        <h2 id="about-title">{about.title}</h2>
        <p className="mt-4 max-w-prose">{about.description}</p>
      </section>
      <section
        id="contact"
        aria-labelledby="contact-title"
        tabIndex={-1}
        className="scroll-mt-4 border-t border-border-subtle py-14 lg:py-24"
      >
        <h2 id="contact-title">{contact.title}</h2>
        <p className="mt-4 max-w-prose">{contact.description}</p>
      </section>
    </div>
  );
}
