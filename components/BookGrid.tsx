import Link from 'next/link';

/**
 * Responsive grid of book covers, shared by any page that lists books.
 *
 * Deliberately not a client component: it renders plain links, so the grid
 * ships inside the server-rendered HTML and the browser can start fetching
 * covers while it parses, rather than waiting for React to hydrate.
 */

export interface BookGridItem {
  id: number;
  slug: string;
  title: string;
  authors?: string | null;
  cover_photo: string;
  status?: 'available' | 'upcoming' | null;
}

interface BookGridProps {
  books: BookGridItem[];
  /** Covers above the fold load eagerly; the rest wait until they scroll near view. */
  eagerCount?: number;
}

export default function BookGrid({ books, eagerCount = 6 }: BookGridProps) {
  return (
    <div className="book-grid">
      {books.map((book, i) => (
        <Link key={book.id} href={`/book/${book.slug}`} className="book-grid-card">
          <div className="book-grid-cover-wrapper">
            <img
              src={book.cover_photo}
              alt={book.title}
              className="book-grid-cover"
              loading={i < eagerCount ? 'eager' : 'lazy'}
              decoding="async"
            />
            {book.status === 'upcoming' && <span className="book-grid-badge">Coming Soon</span>}
          </div>
          <h3 className="book-grid-title">{book.title}</h3>
          {book.authors && <p className="book-grid-author">{book.authors}</p>}
        </Link>
      ))}
    </div>
  );
}
