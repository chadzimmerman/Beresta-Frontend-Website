import { SITE_URL } from '@/lib/seo';

export interface Author {
  slug: string;
  /** English display name */
  name: string;
  /** Every spelling of the name that appears in the books table */
  variants: string[];
  /** Key under "authors" in the locale files */
  i18nKey: 'chad' | 'svetlana';
  amazon?: string;
}

export const AUTHORS: Author[] = [
  {
    slug: 'chad-zimmerman',
    name: 'Chad Zimmerman',
    variants: ['Chad Zimmerman', 'Chad Michael Zimmerman', 'C. M. Zimmerman'],
    i18nKey: 'chad',
    amazon: 'https://www.amazon.com/stores/Chad-Michael-Zimmerman/author/B093YNBZX3',
  },
  {
    slug: 'svetlana-zimmerman',
    name: 'Svetlana Zimmerman',
    variants: ['Svetlana Zimmerman', 'Svetlana Kulagina', 'Svetlana (Kulagina) Zimmerman'],
    i18nKey: 'svetlana',
  },
];

/** Lowercases and collapses runs of whitespace so name matching ignores spacing and case. */
function normalizeName(value: string): string {
  return value.replace(/\s+/g, ' ').trim().toLowerCase();
}

/** Splits a comma-separated name list (as stored in the books table) into trimmed names. */
export function splitNames(value: string | null | undefined): string[] {
  if (!value) return [];
  return value
    .split(',')
    .map((name) => name.replace(/\s+/g, ' ').trim())
    .filter(Boolean);
}

/** Returns the author whose name variants include `name`, or undefined. */
export function findAuthor(name: string | null | undefined): Author | undefined {
  if (!name) return undefined;
  const wanted = normalizeName(name);
  return AUTHORS.find((author) =>
    author.variants.some((variant) => normalizeName(variant) === wanted)
  );
}

/** Stable schema.org @id for an author's Person entity. */
export function personId(slug: string): string {
  return `${SITE_URL}/author/${slug}#person`;
}
