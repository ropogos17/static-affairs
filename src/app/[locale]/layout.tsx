import localFont from "next/font/local";
import { SiteHeader } from "@/components/ui/site-header";
import { getLocale, locales } from "./dictionaries";
import "../globals.css";

const geistSans = localFont({
  src: "../fonts/Geist-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist-sans",
  fallback: ["system-ui", "sans-serif"],
});

const geistMono = localFont({
  src: "../fonts/GeistMono-Variable.woff2",
  weight: "100 900",
  display: "swap",
  variable: "--font-geist-mono",
  adjustFontFallback: false,
  fallback: ["ui-monospace", "monospace"],
  preload: false,
});

export const dynamicParams = false;

export function generateStaticParams() {
  return locales.map((locale) => ({ locale }));
}

export default async function RootLayout({ children }: LayoutProps<"/[locale]">) {
  const locale = await getLocale();

  return (
    <html lang={locale} className={`${geistSans.variable} ${geistMono.variable}`}>
      <body>
        <SiteHeader locale={locale} />
        <main id="main-content" tabIndex={-1} className="scroll-mt-[8px]">
          {children}
        </main>
      </body>
    </html>
  );
}
