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
    <div className="px-[clamp(20px,4vw,24px)] py-12 lg:px-12 lg:py-16 xl:px-16">
      <div className="mx-auto max-w-[1200px] wrap-anywhere">
        <nav aria-label={languageNavigationLabel}>
          <ul className="flex flex-wrap gap-2 -ms-[8px]">
            {locales.map((language) => (
              <li key={language}>
                <a
                  href={`/${language}`}
                  hrefLang={language}
                  lang={language}
                  aria-current={language === locale ? "page" : undefined}
                  className="inline-flex min-h-11 min-w-11 items-center px-[8px] aria-[current=page]:font-semibold"
                >
                  {dictionaries[language].languageName}
                </a>
              </li>
            ))}
          </ul>
        </nav>
        <main className="mt-14 lg:mt-24">
          <h1>Static Affairs</h1>
          <p className="mt-4 max-w-prose text-lg/relaxed hyphens-auto">{homeDescription}</p>
        </main>
      </div>
    </div>
  );
}
