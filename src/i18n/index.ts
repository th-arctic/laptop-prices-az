import az from "./az.json";
import en from "./en.json";

export const translations = { az, en } as const;
export type Locale = keyof typeof translations;

export function getTranslations(locale: Locale) {
  return translations[locale] ?? translations.en;
}