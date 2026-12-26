import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import type { Metadata } from 'next';
import BookPageClient from '@/components/BookPageClient';
import BookBreadcrumbs from '@/components/BookBreadcrumbs';
import BookDetails, { type RelatedBook } from '@/components/BookDetails';
import { SITE_URL, absoluteUrl, trimDescription } from '@/lib/seo';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Rebuild each book page at most once per hour; new slugs work immediately via ISR
export const revalidate = 3600;

// Pre-render all known book slugs at build time
export async function generateStaticParams() {
  const { data } = await getSupabase().from('books').select('slug');
  return (data ?? [])
    .filter((book): book is { slug: string } => typeof book.slug === 'string' && book.slug.length > 0)
    .map((book) => ({ slug: book.slug }));
}

// Maps the book's translation language to a BCP 47 code. Unknown languages are omitted.
const LANGUAGE_CODES: Record<string, string> = {
  english: 'en',
  russian: 'ru',
  japanese: 'ja',
};

function splitNames(value: string | null | undefined): { '@type': 'Person'; name: string }[] {
  if (!value) return [];
  return value
    .split(',')
    .map((name) => name.trim())
    .filter(Boolean)
    .map((name) => ({ '@type': 'Person' as const, name }));
}

// Removes null, undefined, empty strings, and empty arrays/objects so the JSON-LD has no blank fields
function compact<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map(compact).filter((v) => v !== undefined) as unknown as T;
  }
  if (value && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [key, v] of Object.entries(value as Record<string, unknown>)) {
      if (v === null || v === undefined || v === '') continue;
      const cleaned = compact(v);
      if (Array.isArray(cleaned) && cleaned.length === 0) continue;
      if (cleaned && typeof cleaned === 'object' && !Array.isArray(cleaned) && Object.keys(cleaned).length === 0) continue;
      out[key] = cleaned;
    }
    return out as T;
  }
  return value;
}

// Fields needed to decide which books are related to the current one
interface RelatedCandidate {
  slug: string;
  title: string;
  authors: string | null;
  cover_photo: string | null;
  tags: string[] | null;
}

function firstWords(title: string, count = 3): string {
  return title.toLowerCase().split(/\s+/).filter(Boolean).slice(0, count).join(' ');
}

function firstAuthor(authors: string | null | undefined): string {
  return (authors ?? '').split(',')[0]?.trim().toLowerCase() ?? '';
}

// Scores other books by series title (+5), first author (+3) and each shared tag (+1).
// Keeps books with a score above 0, highest first, then by title; returns the top 4.
function pickRelated(
  book: { title: string; authors: string | null; tags: string[] | null },
  candidates: RelatedCandidate[]
): RelatedBook[] {
  const bookSeries = firstWords(book.title);
  const bookAuthor = firstAuthor(book.authors);
  const bookTags = new Set(Array.isArray(book.tags) ? book.tags : []);

  return candidates
    .map((candidate) => {
      let score = 0;
      if (bookSeries && firstWords(candidate.title) === bookSeries) score += 5;
      if (bookAuthor && firstAuthor(candidate.authors) === bookAuthor) score += 3;
      if (Array.isArray(candidate.tags)) {
        for (const tag of candidate.tags) {
          if (bookTags.has(tag)) score += 1;
        }
      }
      return { candidate, score };
    })
    .filter(({ score }) => score > 0)
    .sort((a, b) => b.score - a.score || a.candidate.title.localeCompare(b.candidate.title))
    .slice(0, 4)
    .map(({ candidate }) => ({
      slug: candidate.slug,
      title: candidate.title,
      authors: candidate.authors,
      cover_photo: candidate.cover_photo,
    }));
}

// Per-page <title>, <meta description>, canonical, and Open Graph / Twitter tags
export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await props.params;
  const { data: book } = await getSupabase()
    .from('books')
    .select('title, subtitle, authors, description, cover_photo, slug')
    .eq('slug', slug)
    .single();

  if (!book) return { title: 'Book Not Found | Beresta Press' };

  const firstAuthor = typeof book.authors === 'string' ? book.authors.split(',')[0]?.trim() : '';
  const title = firstAuthor
    ? `${book.title} by ${firstAuthor} | Beresta Press`
    : `${book.title} | Beresta Press`;
  const description = trimDescription(book.description ?? '');
  const path = `/book/${book.slug}`;
  const url = absoluteUrl(path);
  const images = book.cover_photo ? [{ url: absoluteUrl(book.cover_photo) }] : [];

  return {
    title,
    description: description || undefined,
    alternates: { canonical: path },
    openGraph: {
      type: 'book',
      url,
      title,
      description: description || undefined,
      images,
    },
    twitter: { card: 'summary_large_image' },
  };
}

export default async function BookPage(
  props: { params: Promise<{ slug: string }> }
) {
  const { slug } = await props.params;
  const { data: book } = await getSupabase()
    .from('books')
    .select('*')
    .eq('slug', slug)
    .single();

  if (!book) notFound();

  const { data: candidates } = await getSupabase()
    .from('books')
    .select('slug, title, authors, cover_photo, tags')
    .neq('slug', book.slug);
  const related = pickRelated(book, (candidates ?? []) as RelatedCandidate[]);

  const url = `${SITE_URL}/book/${book.slug}`;
  const languageCode = book.translation_language
    ? LANGUAGE_CODES[String(book.translation_language).trim().toLowerCase()]
    : 'en';

  // schema.org/Book, embedded in the server-rendered HTML so Google reads it
  // immediately without executing JavaScript
  const jsonLd = compact({
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': `${url}#book`,
    name: book.title,
    alternateName: book.subtitle,
    description: book.description,
    isbn: book.isbn,
    datePublished: book.publication_date,
    inLanguage: languageCode,
    bookFormat: 'https://schema.org/Paperback',
    genre: Array.isArray(book.tags) ? book.tags : undefined,
    image: book.cover_photo ? absoluteUrl(book.cover_photo) : undefined,
    url,
    author: splitNames(book.authors),
    translator: splitNames(book.translators),
    illustrator: splitNames(book.illustrators),
    publisher: {
      '@type': 'Organization',
      '@id': `${SITE_URL}/#organization`,
      name: 'Beresta Press',
      url: SITE_URL,
    },
    sameAs: book.amazon_link ? [book.amazon_link] : undefined,
    ...(book.page_count ? { numberOfPages: book.page_count } : {}),
    ...(book.status === 'available' && book.inventory !== 0
      ? {
          offers: {
            '@type': 'Offer',
            price: book.price,
            priceCurrency: 'USD',
            availability: 'https://schema.org/InStock',
            itemCondition: 'https://schema.org/NewCondition',
            url,
          },
        }
      : {}),
  });

  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Home', item: SITE_URL },
      { '@type': 'ListItem', position: 2, name: 'Books', item: `${SITE_URL}/books` },
      { '@type': 'ListItem', position: 3, name: book.title, item: url },
    ],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <BookPageClient
        book={book}
        breadcrumbs={<BookBreadcrumbs title={book.title} />}
        extra={<BookDetails book={book} related={related} />}
      />
    </>
  );
}
