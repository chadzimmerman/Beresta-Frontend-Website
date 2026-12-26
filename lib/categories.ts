/** Category names as shown in the header nav. Each one is also a value in the books `tags` column. */
export const NAV_CATEGORIES = [
  'Fiction', 'Non-Fiction', 'Fairy Tales', 'Translation',
  'Japanese', 'Russian', 'Children', 'Coloring',
];

/** Tags that are no longer offered as categories. Kept out of the nav and the sitemap. */
export const RETIRED_CATEGORIES = ['Poetry'];

/** Maps a category name to its key under "categoryIntros" and "categoryNames" in the locale files. */
export const CATEGORY_KEYS: Record<string, string> = {
  'Fiction': 'fiction',
  'Non-Fiction': 'nonFiction',
  'Fairy Tales': 'fairyTales',
  'Translation': 'translation',
  'Japanese': 'japanese',
  'Russian': 'russian',
  'Children': 'children',
  'Coloring': 'coloring',
};

/** Returns the locale key for a category, or null when the category has no intro. */
export function categoryKey(category: string): string | null {
  return Object.prototype.hasOwnProperty.call(CATEGORY_KEYS, category)
    ? CATEGORY_KEYS[category]
    : null;
}
