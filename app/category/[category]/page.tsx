import { createClient } from '@supabase/supabase-js';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import CategoryPageClient, { type CategoryBook } from '@/components/CategoryPageClient';
import { categoryKey } from '@/lib/categories';
import { SITE_URL, absoluteUrl, trimDescription } from '@/lib/seo';
import en from '@/locales/en/translation.json';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Rebuild each category page at most once per hour, same as book pages
export const revalidate = 3600;

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

function capitalize(value: string): string {
  return value.charAt(0).toUpperCase() + value.slice(1);
}

// English intro for a category key, or null when the category has none
function englishIntro(key: string | null): string | null {
  if (!key) return null;
  const intros = en.categoryIntros as Record<string, string>;
  return intros[key] ?? null;
}

// Books tagged with this category, server-side so the links are in the HTML
async function getCategoryBooks(category: string): Promise<CategoryBook[]> {
  const { data } = await getSupabase()
    .from('books')
    .select('slug, title, authors, cover_photo')
    .contains('tags', [category]);

  const rows = (data ?? []) as Array<{
    slug: string | null;
    title: string;
    authors: string | null;
    cover_photo: string | null;
  }>;

  return rows
    .filter((row): row is CategoryBook => typeof row.slug === 'string' && row.slug.length > 0)
    .map((row) => ({
      slug: row.slug,
      title: row.title,
      authors: row.authors,
      cover_photo: row.cover_photo,
    }));
}

export async function generateMetadata(
  props: { params: Promise<{ category: string }> }
): Promise<Metadata> {
  const { category: raw } = await props.params;
  const category = safeDecode(raw);
  const Category = capitalize(category);
  const path = `/category/${encodeURIComponent(category)}`;
  const intro = englishIntro(categoryKey(category));

  const title = `${Category} Books | Beresta Press`;
  const description = intro
    ? trimDescription(intro, 155)
    : `Books in ${category} from Beresta Press, an independent publisher of rare and untranslated works. Browse our ${category} titles and order signed copies.`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'website',
      url: absoluteUrl(path),
      title,
      description,
    },
  };
}

export default async function CategoryPage(
  props: { params: Promise<{ category: string }> }
) {
  const { category: raw } = await props.params;
  const category = safeDecode(raw);
  const key = categoryKey(category);
  const intro = englishIntro(key);
  const books = await getCategoryBooks(category);
  // An empty category (a retired tag or a mistyped URL) is a 404, not a thin page
  if (books.length === 0) notFound();

  const Category = capitalize(category);
  const url = `${SITE_URL}/category/${encodeURIComponent(category)}`;

  // schema.org BreadcrumbList and CollectionPage, embedded in the server-rendered HTML
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: Category, item: url },
    ],
  };

  const collectionJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'CollectionPage',
    '@id': `${url}#collection`,
    name: `${Category} Books`,
    ...(intro ? { description: intro } : {}),
    url,
    isPartOf: { '@id': `${SITE_URL}/#website` },
    ...(books.length > 0
      ? {
          mainEntity: {
            '@type': 'ItemList',
            numberOfItems: books.length,
            itemListElement: books.map((book, index) => ({
              '@type': 'ListItem',
              position: index + 1,
              url: `${SITE_URL}/book/${book.slug}`,
              name: book.title,
            })),
          },
        }
      : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(collectionJsonLd) }}
      />
      <CategoryPageClient category={category} categoryKey={key} books={books} />
    </>
  );
}
