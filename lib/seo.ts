export const SITE_URL = 'https://berestapress.com';

/** Returns an absolute URL. Input that already starts with http(s) is returned unchanged. */
export function absoluteUrl(pathOrUrl: string): string {
  if (/^https?:\/\//i.test(pathOrUrl)) return pathOrUrl;
  return `${SITE_URL}${pathOrUrl.startsWith('/') ? '' : '/'}${pathOrUrl}`;
}

/**
 * Collapses whitespace and cuts long text at the last word boundary before
 * `max`, appending an ellipsis. The result never exceeds `max` characters.
 */
export function trimDescription(text: string, max = 158): string {
  const clean = (text ?? '').replace(/\s+/g, ' ').trim();
  if (clean.length <= max) return clean;

  const limit = max - 1; // room for the ellipsis
  const head = clean.slice(0, limit + 1);
  const lastSpace = head.lastIndexOf(' ');
  const base = lastSpace > 0 ? head.slice(0, lastSpace) : clean.slice(0, limit);
  return `${base.replace(/[\s,;:]+$/, '')}…`;
}
