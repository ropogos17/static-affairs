import type { Metadata } from "next";
import { About } from "@/components/sections/about";
import { Contact } from "@/components/sections/contact";
import { EngineeringApproach } from "@/components/sections/engineering-approach";
import { HomeHero } from "@/components/sections/home-hero";
import { SelectedWork } from "@/components/sections/selected-work";
import { Services } from "@/components/sections/services";
import { SitePage } from "@/components/ui/site-page";
import { getPageMetadata } from "../page-metadata";
import { dictionaries, getLocale } from "./dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getLocale();
  const { homeDescription } = dictionaries[locale];

  return getPageMetadata({
    locale,
    title: `Static Affairs | ${homeDescription}`,
    description: homeDescription,
    indexablePath: "",
  });
}

export default async function Home() {
  const locale = await getLocale();
  const { hero, services, approach, about, contact } = dictionaries[locale];

  return (
    <SitePage locale={locale}>
      <div className="page-container @container wrap-anywhere [&:lang(de)]:hyphens-auto">
        <HomeHero hero={hero} />
        <Services services={services} />
        <SelectedWork locale={locale} />
        <EngineeringApproach approach={approach} />
        <About about={about} />
      </div>
      <Contact contact={contact} />
    </SitePage>
  );
}
