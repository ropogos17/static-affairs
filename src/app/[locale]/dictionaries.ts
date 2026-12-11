import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import de from "../../../messages/de.json";
import en from "../../../messages/en.json";
import type { ProjectStatus } from "../../../content/projects";
import { locales, type Locale } from "../locales";

export { locales, type Locale } from "../locales";

export const legalPages = ["impressum", "privacy"] as const;
export type LegalPage = (typeof legalPages)[number];

export type Dictionary = {
  languageName: string;
  languageNavigationLabel: string;
  sectionNavigationLabel: string;
  menuLabel: string;
  skipLinkLabel: string;
  homeDescription: string;
  footer: {
    navigationLabel: string;
    legalLabel: string;
    backToTop: string;
  };
  legal: Record<LegalPage, { title: string; pendingNotice: string }>;
  hero: {
    eyebrow: string;
    title: string;
    description: string;
    contactLink: string;
    servicesLink: string;
  };
  services: {
    title: string;
    heading: string;
    items: Record<"web" | "automation" | "backend", { title: string; description: string }>;
  };
  work: {
    title: string;
    description: string;
    selectedTitle: string;
    allProjects: string;
    caseStudy: string;
    backToWork: string;
    technologies: string;
    status: Record<ProjectStatus, string>;
  };
  approach: {
    title: string;
    eyebrow: string;
    heading: string;
    stages: Record<"discuss" | "plan" | "develop" | "deliver", { title: string; description: string }>;
    support: { title: string; description: string };
  };
  about: {
    title: string;
    heading: string;
    description: string;
    details: Record<"location" | "collaboration" | "languages" | "education", { label: string; value: string }>;
    technologies: string;
  };
  contact: {
    title: string;
    description: string;
    bookingLink: string;
    emailConsultationLink: string;
    emailGuidance: string;
    consultationTitle: string;
    details: { label: string; value: string }[];
  };
};

export const dictionaries: Record<Locale, Dictionary> = { en, de };

export async function getLocale(): Promise<Locale> {
  const requestedLocale = await rootLocale();
  const locale = locales.find((supported) => supported === requestedLocale);
  if (!locale) notFound();
  return locale;
}
