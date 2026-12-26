'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import '@/styles/book-details.css';
import AltHeader from './AltHeader';
import Footer from './Footer';

export interface CategoryBook {
  slug: string;
  title: string;
  authors: string | null;
  cover_photo: string | null;
}

interface CategoryPageClientProps {
  /** Category as stored in the books tags, e.g. "Fairy Tales" */
  category: string;
  /** Key under "categoryIntros" and "categoryNames", or null for an unknown category */
  categoryKey: string | null;
  books: CategoryBook[];
}

export default function CategoryPageClient({ category, categoryKey, books }: CategoryPageClientProps) {
  const { t } = useTranslation() as { t: (key: string, options?: Record<string, string>) => string };

  const name = categoryKey ? t(`categoryNames.${categoryKey}`) : category;
  const intro = categoryKey ? t(`categoryIntros.${categoryKey}`) : null;
  const title = t('categoryPage.title', { category: name });

  return (
    <div className="app-page-wrapper">
      <AltHeader />
      <div className="category-content-and-stretch">
        <div className="category-page-container">
          <nav className="bd-breadcrumbs" aria-label={t('bookDetails.breadcrumb')}>
            <ol>
              <li>
                <Link href="/">{t('bookDetails.home')}</Link>
              </li>
              <li>
                <span aria-current="page">{name}</span>
              </li>
            </ol>
          </nav>

          <h1 className="category-title">{title}</h1>
          {intro && <p className="category-intro">{intro}</p>}

          <div className="category-grid">
            {books.map((book) => (
              <div key={book.slug} className="category-card">
                <Link href={`/book/${book.slug}`} className="category-cover-link">
                  <img
                    src={book.cover_photo ?? undefined}
                    alt={book.title}
                    className="category-cover-image"
                  />
                </Link>
                <h3 className="category-book-title">
                  <Link href={`/book/${book.slug}`} className="category-book-link">
                    {book.title}
                  </Link>
                </h3>
                <p className="category-author">{book.authors}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
      <Footer />
    </div>
  );
}
