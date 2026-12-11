import type { Metadata } from "next";
import { About } from "@/components/sections/about";
import { EngineeringApproach } from "@/components/sections/engineering-approach";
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
  const { hero, services, approach, about, contact } = dictionaries[await getLocale()];

  return (
    <div className="page-container @container wrap-anywhere [&:lang(de)]:hyphens-auto">
      <HomeHero hero={hero} />
      <Services services={services} />
      <EngineeringApproach approach={approach} />
      <About about={about} />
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
