import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import AltHeader from '@/components/AltHeader';
import BookGrid, { type BookGridItem } from '@/components/BookGrid';
import Footer from '@/components/Footer';

/**
 * The full catalog. Server-rendered so the covers are in the HTML and
 * search engines can index every title from one page, which a client-side
 * search results page cannot offer.
 *
 * The page is grouped rather than a flat grid: we often publish several
 * volumes of one line at a time, so an ungrouped list reads as the same
 * book repeated. See issue #13.
 *
 * Grouping currently keys off `carousel_category`. That is a subject
 * grouping, not a series: `saints` alone holds St. Tikhon, St. Innocent and
 * Malinovsky. When `series` / `series_position` exist, only GROUP_ORDER,
 * GROUP_LABELS and groupKeyOf below need to change; the rest of the page
 * is already series-shaped.
 */

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'All Books | Beresta Press',
  description:
    'Browse the complete Beresta Press catalog: Orthodox theology, Russian literature in translation, folklore, and language-learning titles.',
  alternates: { canonical: 'https://berestapress.com/books' },
};

interface CatalogBook extends BookGridItem {
  created_at: string;
  carousel_category: string | null;
  anticipated_release_date: string | null;
}

const OTHER = 'other';

/** Section order down the page. */
const GROUP_ORDER = ['japanese', 'russian', 'saints', 'philosophy', OTHER];

const GROUP_LABELS: Record<string, string> = {
  japanese: 'Yokai & Japanese Learning',
  russian: 'Russian Folklore & Fairy Tales',
  saints: 'Orthodox Translations',
  philosophy: 'Russian Philosophy',
  [OTHER]: 'Other Titles',
};

/** A book with no category still gets a section rather than vanishing. */
function groupKeyOf(book: CatalogBook): string {
  const key = book.carousel_category;
  return key && key in GROUP_LABELS ? key : OTHER;
}

/** Oldest first, so multi-volume lines read in publication order. */
function byPublicationOrder(a: CatalogBook, b: CatalogBook) {
  return a.created_at.localeCompare(b.created_at);
}

/** Soonest first; undated releases sit at the end. */
function bySoonest(a: CatalogBook, b: CatalogBook) {
  if (a.anticipated_release_date && b.anticipated_release_date) {
    return a.anticipated_release_date.localeCompare(b.anticipated_release_date);
  }
  if (a.anticipated_release_date) return -1;
  if (b.anticipated_release_date) return 1;
  return byPublicationOrder(a, b);
}

export default async function AllBooksPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data } = await supabase
    .from('books')
    .select(
      'id, slug, title, authors, cover_photo, status, created_at, carousel_category, anticipated_release_date'
    )
    .order('created_at', { ascending: false });

  const books = (data ?? []) as CatalogBook[];
  const available = books.filter((b) => b.status !== 'upcoming');
  const upcoming = books.filter((b) => b.status === 'upcoming').sort(bySoonest);

  // Newest available title from each group, so the top of the page shows the
  // range of what we publish instead of whichever line we shipped last.
  // `books` arrives newest first, so the first hit per group is the newest.
  const seen = new Set<string>();
  const newReleases = available
    .filter((book) => {
      const key = groupKeyOf(book);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => GROUP_ORDER.indexOf(groupKeyOf(a)) - GROUP_ORDER.indexOf(groupKeyOf(b)));

  // Sections list available titles only. Upcoming books already have their own
  // section above, and listing them twice on a 16-title page reads as padding.
  const sections = GROUP_ORDER.map((key) => ({
    key,
    label: GROUP_LABELS[key],
    books: available.filter((book) => groupKeyOf(book) === key).sort(byPublicationOrder),
  })).filter((section) => section.books.length > 0);

  return (
    <div className="app-page-wrapper">
      <AltHeader />
      <div className="search-results-content">
        {/* Visually hidden, not removed: the page still needs one h1 for search
            engines and screen readers, but on screen the section headings below
            already say what this page is. */}
        <h1 className="visually-hidden">All Books</h1>

        {newReleases.length > 0 && (
          <section className="catalog-section">
            <h2 className="catalog-section-title">New Releases</h2>
            <p className="catalog-section-note">The latest from each of our lines.</p>
            <BookGrid books={newReleases} eagerCount={newReleases.length} />
          </section>
        )}

        {upcoming.length > 0 && (
          <section className="catalog-section">
            <h2 className="catalog-section-title">Coming Soon</h2>
            <p className="catalog-section-note">In production now.</p>
            <BookGrid books={upcoming} eagerCount={0} />
          </section>
        )}

        {sections.map((section) => (
          <section className="catalog-section" key={section.key}>
            <h2 className="catalog-section-title">{section.label}</h2>
            <p className="catalog-section-note">
              {section.books.length} {section.books.length === 1 ? 'title' : 'titles'}
            </p>
            <BookGrid books={section.books} eagerCount={0} />
          </section>
        ))}
      </div>
      <Footer />
    </div>
  );
}
