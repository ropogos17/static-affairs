import type { Locale } from "@/app/[locale]/dictionaries";
import { publicConfig } from "../../src/config/public";

type LocalizedText = Record<Locale, string>;

export type ProjectStatus = "completed" | "inDevelopment";

export type Project = {
  slug: string;
  title: string;
  category: LocalizedText;
  status: ProjectStatus;
  publication: "draft" | "published";
  technologies?: readonly string[];
  description?: LocalizedText;
  image?: {
    src: `/projects/${string}`;
    alt: LocalizedText;
    width: number;
    height: number;
  };
  links?: readonly { href: `https://${string}`; label: LocalizedText }[];
};

export const projects: readonly Project[] = [
  {
    slug: "event-master",
    title: "Event Master",
    category: { en: ".NET development", de: ".NET-Entwicklung" },
    status: "completed",
    publication: "draft",
    technologies: ["C#", ".NET", "React"],
  },
  {
    slug: "project-expiry",
    title: "Project Expiry",
    category: { en: "Flutter development", de: "Flutter-Entwicklung" },
    status: "inDevelopment",
    publication: "draft",
    technologies: ["Flutter", "Dart", "Go", "PostgreSQL", "Docker"],
  },
  {
    slug: "personal-automation",
    title: "Personal Automation",
    category: { en: "Automation", de: "Automatisierung" },
    status: "inDevelopment",
    publication: "draft",
    technologies: ["n8n", "Grok API"],
  },
  {
    slug: "static-affairs",
    title: "Static Affairs",
    category: { en: "Web development", de: "Webentwicklung" },
    status: "inDevelopment",
    publication: "draft",
    technologies: ["Next.js", "TypeScript", "React", "Tailwind"],
  },
];

export function getPublishedProjects(): readonly Project[] {
  return projects.filter(({ publication }) => publication === "published");
}

export function getVisibleProjects(): readonly Project[] {
  return publicConfig.showDraftProjects ? projects : getPublishedProjects();
}
