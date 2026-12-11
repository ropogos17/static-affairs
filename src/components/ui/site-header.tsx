import { dictionaries, locales, type Locale } from "@/app/[locale]/dictionaries";
import { getSectionLinks } from "@/components/lib/section-links";
import { MobileNavigation } from "./mobile-navigation";

function SectionNavigation({ locale }: { locale: Locale }) {
  const messages = dictionaries[locale];

  return (
    <nav aria-label={messages.sectionNavigationLabel}>
      <ul className="flex flex-col gap-1 header-wide:flex-row header-wide:flex-wrap">
        {getSectionLinks(locale).map(({ href, title }) => (
          <li key={href}>
            <a
              href={href}
              className="flex min-h-11 items-center rounded-md px-3 py-2 font-medium text-foreground no-underline hover:bg-surface-muted hover:text-primary-hover"
            >
              {title}
            </a>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SiteHeader({ locale, pagePath }: { locale: Locale; pagePath: string }) {
  const messages = dictionaries[locale];

  return (
    <header id="top" tabIndex={-1} className="border-b border-border-subtle bg-surface focus-visible:-outline-offset-2">
      <a
        href="#main-content"
        className="sr-only z-10 rounded-md bg-surface px-3 py-2 focus:not-sr-only focus:absolute focus:start-3 focus:top-3"
      >
        {messages.skipLinkLabel}
      </a>
      <div className="page-container @container/site-header">
        <div className="flex flex-wrap items-center gap-x-[8px] gap-y-[12px] py-[12px] wrap-anywhere header-wide:gap-x-[24px] header-wide:py-[16px]">
          <a
            href={`/${locale}`}
            className="me-auto flex min-h-11 items-center text-lg font-semibold text-foreground no-underline hover:text-primary-hover"
          >
            Static Affairs
          </a>
          <div id="desktop-navigation" className="hidden noscript:block noscript:basis-full header-wide:block header-wide:noscript:basis-auto">
            <SectionNavigation locale={locale} />
          </div>
          <nav aria-label={messages.languageNavigationLabel}>
            <ul className="flex gap-[4px]">
              {locales.map((language) => (
                <li key={language}>
                  <a
                    href={`/${language}${pagePath}`}
                    hrefLang={language}
                    lang={language}
                    aria-label={dictionaries[language].languageName}
                    aria-current={language === locale ? "page" : undefined}
                    className="inline-flex min-h-11 min-w-11 items-center justify-center rounded-md px-1 text-sm font-medium text-foreground uppercase no-underline hover:bg-surface-muted hover:text-primary-hover aria-[current=page]:bg-surface-tint aria-[current=page]:font-semibold aria-[current=page]:underline"
                  >
                    {language}
                  </a>
                </li>
              ))}
            </ul>
          </nav>
          <MobileNavigation label={messages.menuLabel}>
            <SectionNavigation locale={locale} />
          </MobileNavigation>
        </div>
      </div>
    </header>
  );
}
