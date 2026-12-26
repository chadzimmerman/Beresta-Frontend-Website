import { notFound } from 'next/navigation';
import { createClient } from '@supabase/supabase-js';
import type { Metadata } from 'next';
import AuthorPageClient, { type AuthorPageBook, type BookRole } from '@/components/AuthorPageClient';
import { AUTHORS, findAuthor, personId, splitNames, type Author } from '@/lib/authors';
import { SITE_URL, absoluteUrl, trimDescription } from '@/lib/seo';
import en from '@/locales/en/translation.json';

function getSupabase() {
  return createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );
}

// Rebuild each author page at most once per hour, same as book pages
export const revalidate = 3600;

// Pre-render the known author pages at build time
export async function generateStaticParams() {
  return AUTHORS.map((author) => ({ slug: author.slug }));
}

function findBySlug(slug: string): Author | undefined {
  return AUTHORS.find((author) => author.slug === slug);
}

// English copy for metadata and JSON-LD (the page body is translated on the client)
function englishCopy(author: Author) {
  return en.authors[author.i18nKey];
}

interface BookRow {
  slug: string;
  title: string;
  authors: string | null;
  translators: string | null;
  illustrators: string | null;
  cover_photo: string | null;
  publication_date: string | null;
}

// Returns every book where this author appears as an author, translator or illustrator
async function getAuthorBooks(author: Author): Promise<AuthorPageBook[]> {
  const { data } = await getSupabase()
    .from('books')
    .select('slug, title, authors, translators, illustrators, cover_photo, publication_date');

  const rows = (data ?? []) as BookRow[];
  const matches: (AuthorPageBook & { publication_date: string | null })[] = [];

  for (const row of rows) {
    if (typeof row.slug !== 'string' || !row.slug) continue;
    const roles: BookRole[] = [];
    const check = (value: string | null, role: BookRole) => {
      if (splitNames(value).some((name) => findAuthor(name)?.slug === author.slug)) {
        roles.push(role);
      }
    };
    check(row.authors, 'author');
    check(row.translators, 'translator');
    check(row.illustrators, 'illustrator');
    if (roles.length === 0) continue;

    matches.push({
      slug: row.slug,
      title: row.title,
      cover_photo: row.cover_photo,
      roles,
      publication_date: row.publication_date,
    });
  }

  // Newest first; books without a date go last
  matches.sort(
    (a, b) =>
      (b.publication_date ?? '').localeCompare(a.publication_date ?? '') ||
      a.title.localeCompare(b.title)
  );

  return matches.map(({ publication_date: _date, ...book }) => book);
}

export async function generateMetadata(
  props: { params: Promise<{ slug: string }> }
): Promise<Metadata> {
  const { slug } = await props.params;
  const author = findBySlug(slug);
  if (!author) return { title: 'Author Not Found | Beresta Press' };

  const copy = englishCopy(author);
  const title = `${copy.name} | ${copy.role} | Beresta Press`;
  const description = trimDescription(copy.bio);
  const path = `/author/${author.slug}`;

  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      type: 'profile',
      url: absoluteUrl(path),
      title,
      description,
    },
  };
}

export default async function AuthorPage(
  props: { params: Promise<{ slug: string }> }
) {
  const { slug } = await props.params;
  const author = findBySlug(slug);
  if (!author) notFound();

  const copy = englishCopy(author);
  const books = await getAuthorBooks(author);
  const url = `${SITE_URL}/author/${author.slug}`;

  // schema.org/Person, embedded in the server-rendered HTML
  const jsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Person',
    '@id': personId(author.slug),
    name: copy.name,
    alternateName: author.variants.filter((variant) => variant !== copy.name),
    url,
    jobTitle: copy.role,
    description: copy.shortBio,
    worksFor: { '@id': `${SITE_URL}/#organization` },
    ...(author.amazon ? { sameAs: [author.amazon] } : {}),
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <AuthorPageClient
        author={{ slug: author.slug, i18nKey: author.i18nKey }}
        books={books}
      />
    </>
  );
}
