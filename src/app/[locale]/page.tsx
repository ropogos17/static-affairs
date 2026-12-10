import type { Metadata } from "next";
import { dictionaries, getLocale, locales } from "./dictionaries";

export async function generateMetadata(): Promise<Metadata> {
  const { homeDescription } = dictionaries[await getLocale()];

  return {
    title: `Static Affairs | ${homeDescription}`,
    description: homeDescription,
  };
}

export default async function Home() {
  const locale = await getLocale();
  const { homeDescription, languageNavigationLabel } = dictionaries[locale];

  return (
    <div className="mx-auto max-w-3xl px-6 py-12 sm:px-12 sm:py-16">
      <nav aria-label={languageNavigationLabel}>
        <ul className="flex flex-wrap gap-2">
          {locales.map((language) => (
            <li key={language}>
              <a
                href={`/${language}`}
                hrefLang={language}
                lang={language}
                aria-current={language === locale ? "page" : undefined}
                className="inline-flex min-h-11 items-center px-3 text-primary underline hover:text-primary-hover focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary aria-[current=page]:font-semibold"
              >
                {dictionaries[language].languageName}
              </a>
            </li>
          ))}
        </ul>
      </nav>
      <main className="mt-8 wrap-anywhere">
        <h1 className="text-3xl font-semibold">Static Affairs</h1>
        <p className="mt-3 text-lg leading-relaxed">{homeDescription}</p>
      </main>
    </div>
  );
}
