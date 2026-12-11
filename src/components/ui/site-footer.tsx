import { dictionaries, legalPages, type Locale } from "@/app/[locale]/dictionaries";
import { getSectionLinks } from "@/components/lib/section-links";

const linkClassName = "inline-flex min-h-11 items-center py-1";
const copyrightYear = new Date().getUTCFullYear();

export function SiteFooter({ locale }: { locale: Locale }) {
  const { about, footer, legal } = dictionaries[locale];

  return (
    <footer className="border-t border-border-subtle bg-surface-muted">
      <div className="page-container @container wrap-anywhere [&:lang(de)]:hyphens-auto">
        <div className="grid gap-x-8 gap-y-6 py-8 @min-[36em]:grid-cols-3">
          <div>
            <p className="text-lg font-semibold">Static Affairs</p>
            <p className="mt-1 text-muted-foreground">{about.details.location.value}</p>
          </div>
          <nav aria-labelledby="footer-navigation">
            <p id="footer-navigation" className="font-semibold">{footer.navigationLabel}</p>
            <ul className="mt-1">
              {getSectionLinks(locale).map(({ href, title }) => (
                <li key={href}>
                  <a href={href} className={linkClassName}>{title}</a>
                </li>
              ))}
            </ul>
          </nav>
          <nav aria-labelledby="footer-legal">
            <p id="footer-legal" className="font-semibold">{footer.legalLabel}</p>
            <ul className="mt-1">
              {legalPages.map((page) => (
                <li key={page}>
                  <a href={`/${locale}/${page}`} className={linkClassName}>{legal[page].title}</a>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <div className="flex flex-wrap items-center justify-between gap-x-6 border-t border-border-subtle py-3 text-sm">
          <p className="text-muted-foreground">© {copyrightYear} Static Affairs</p>
          <a href="#top" className={linkClassName}>{footer.backToTop}</a>
        </div>
      </div>
    </footer>
  );
}
