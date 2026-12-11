import type { ReactNode } from "react";
import type { Locale } from "@/app/[locale]/dictionaries";
import { SiteFooter } from "./site-footer";
import { SiteHeader } from "./site-header";

export function SitePage({
  locale,
  pagePath = "",
  children,
}: {
  locale: Locale;
  pagePath?: string;
  children: ReactNode;
}) {
  return (
    <>
      <SiteHeader locale={locale} pagePath={pagePath} />
      <main id="main-content" tabIndex={-1} className="flex-1 scroll-mt-[8px]">
        {children}
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
