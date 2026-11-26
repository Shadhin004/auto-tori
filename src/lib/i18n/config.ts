export const LOCALES = ["fi", "sv", "en"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "fi";

export function hasLocale(value: string): value is Locale {
  return (LOCALES as readonly string[]).includes(value);
}

export const LOCALE_META: Record<
  Locale,
  { code: string; label: string; nativeName: string; htmlLang: string; ogLocale: string }
> = {
  fi: {
    code: "FI",
    label: "Suomi",
    nativeName: "Suomi",
    htmlLang: "fi-FI",
    ogLocale: "fi_FI",
  },
  sv: {
    code: "SV",
    label: "Svenska",
    nativeName: "Svenska",
    htmlLang: "sv-FI",
    ogLocale: "sv_FI",
  },
  en: {
    code: "EN",
    label: "English",
    nativeName: "English",
    htmlLang: "en-US",
    ogLocale: "en_US",
  },
};

export const SITE_NAME = "Autotori";
export const SITE_DOMAIN = "https://autotori.fi";
