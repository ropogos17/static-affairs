import type { Metadata } from "next";
import { HomeHero } from "@/components/sections/home-hero";
import { Services } from "@/components/sections/services";
import { dictionaries, getLocale } from "./dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const { homeDescription } = dictionaries[await getLocale()];

  return {
    title: `Static Affairs | ${homeDescription}`,
    description: homeDescription,
  };
}

export default async function Home() {
  const { hero, services, about, contact } = dictionaries[await getLocale()];

  return (
    <div className="page-container wrap-anywhere [&:lang(de)]:hyphens-auto">
      <HomeHero hero={hero} />
      <Services services={services} />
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
