import type { Locale } from '../config';
import { ar } from './ar';
import type { Dictionary } from './en';
import { en } from './en';
import { fr } from './fr';

export type { Dictionary };

export const dictionaries: Record<Locale, Dictionary> = {
  fr,
  en,
  ar,
};

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale];
}
