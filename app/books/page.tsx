import type { Metadata } from 'next';
import { createClient } from '@supabase/supabase-js';
import AltHeader from '@/components/AltHeader';
import BookGrid, { type BookGridItem } from '@/components/BookGrid';
import Footer from '@/components/Footer';

/**
 * The full catalog. Server-rendered so the covers are in the HTML and
 * search engines can index every title from one page, which a client-side
 * search results page cannot offer.
 */

export const revalidate = 3600;

export const metadata: Metadata = {
  title: 'All Books | Beresta Press',
  description:
    'Browse the complete Beresta Press catalog: Orthodox theology, Russian literature in translation, folklore, and language-learning titles.',
  alternates: { canonical: 'https://berestapress.com/books' },
};

export default async function AllBooksPage() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // Available titles first, then newest, so upcoming books sit at the end
  const { data } = await supabase
    .from('books')
    .select('id, slug, title, authors, cover_photo, status')
    .order('status', { ascending: true })
    .order('created_at', { ascending: false });

  const books = (data ?? []) as BookGridItem[];

  return (
    <div className="app-page-wrapper">
      <AltHeader />
      <div className="search-results-content">
        <h1 className="search-results-title">All Books</h1>
        <p className="all-books-count">
          {books.length} {books.length === 1 ? 'title' : 'titles'}
        </p>
        <BookGrid books={books} />
      </div>
      <Footer />
    </div>
  );
}
