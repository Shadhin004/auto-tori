import type { Locale } from "./config";
import fi from "./dictionaries/fi";
import sv from "./dictionaries/sv";
import en from "./dictionaries/en";

// Structural shape uses deep string leaf types so any locale dictionary matches cleanly.
type DeepStringify<T> = T extends readonly string[]
  ? readonly string[]
  : T extends object
  ? { readonly [K in keyof T]: DeepStringify<T[K]> }
  : string;

export type Dictionary = DeepStringify<typeof fi>;

const dictionaries: Record<Locale, Dictionary> = {
  fi,
  sv,
  en,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.fi;
}

export function formatEur(amount: number, locale: Locale): string {
  const intlLocale = locale === "sv" ? "sv-FI" : locale === "en" ? "en-GB" : "fi-FI";
  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency: "EUR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function formatNumber(num: number, locale: Locale): string {
  const intlLocale = locale === "sv" ? "sv-FI" : locale === "en" ? "en-GB" : "fi-FI";
  return new Intl.NumberFormat(intlLocale).format(num);
}
