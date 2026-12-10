import { notFound } from "next/navigation";
import { locale as rootLocale } from "next/root-params";
import de from "../../../messages/de.json";
import en from "../../../messages/en.json";

export const locales = ["en", "de"] as const;
type Locale = (typeof locales)[number];

type Dictionary = {
  languageName: string;
  languageNavigationLabel: string;
  homeDescription: string;
};

export const dictionaries: Record<Locale, Dictionary> = { en, de };

export async function getLocale(): Promise<Locale> {
  const requestedLocale = await rootLocale();
  const locale = locales.find((supported) => supported === requestedLocale);
  if (!locale) notFound();
  return locale;
}
