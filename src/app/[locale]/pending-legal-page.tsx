import type { Metadata } from "next";
import { SitePage } from "@/components/ui/site-page";
import { getPageMetadata } from "../page-metadata";
import { dictionaries, getLocale, type LegalPage } from "./dictionaries";

export async function getPendingLegalMetadata(page: LegalPage): Promise<Metadata> {
  const locale = await getLocale();
  const { title, pendingNotice } = dictionaries[locale].legal[page];

  return getPageMetadata({
    locale,
    title: `${title} | Static Affairs`,
    description: pendingNotice,
  });
}

export async function PendingLegalPage({ page }: { page: LegalPage }) {
  const locale = await getLocale();
  const { title, pendingNotice } = dictionaries[locale].legal[page];

  return (
    <SitePage locale={locale} pagePath={`/${page}`}>
      <div className="page-container py-14 wrap-anywhere lg:py-24 [&:lang(de)]:hyphens-auto">
        <h1>{title}</h1>
        <p className="mt-6 max-w-[65ch] border-s-2 border-primary bg-surface-tint px-4 py-3">
          {pendingNotice}
        </p>
      </div>
    </SitePage>
  );
}
