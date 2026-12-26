'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import '@/styles/author.css';
import AltHeader from './AltHeader';
import Footer from './Footer';

export type BookRole = 'author' | 'translator' | 'illustrator';

export interface AuthorPageBook {
  slug: string;
  title: string;
  cover_photo: string | null;
  roles: BookRole[];
}

interface AuthorPageClientProps {
  author: { slug: string; i18nKey: 'chad' | 'svetlana' };
  books: AuthorPageBook[];
}

export default function AuthorPageClient({ author, books }: AuthorPageClientProps) {
  const { t } = useTranslation() as { t: (key: string) => string };
  const base = `authors.${author.i18nKey}`;

  return (
    <div className="author-page">
      <AltHeader />
      <main className="author-container">
        <header className="author-intro">
          <h1 className="author-name">{t(`${base}.name`)}</h1>
          <p className="author-role">{t(`${base}.role`)}</p>
          <p className="author-bio">{t(`${base}.bio`)}</p>
        </header>

        {books.length > 0 && (
          <section className="author-books" aria-labelledby="author-books-heading">
            <h2 id="author-books-heading" className="author-books-heading">
              {t('authors.booksTitle')}
            </h2>
            <ul className="author-book-grid">
              {books.map((book) => (
                <li key={book.slug}>
                  <Link href={`/book/${book.slug}`} className="author-book-card">
                    {book.cover_photo && (
                      <img
                        src={book.cover_photo}
                        alt={book.title}
                        width={300}
                        height={425}
                        loading="lazy"
                        decoding="async"
                        className="author-book-cover"
                      />
                    )}
                    <span className="author-book-title">{book.title}</span>
                    <span className="author-book-roles">
                      {book.roles.map((role) => (
                        <span key={role} className="author-role-badge">
                          {t(`authors.roles.${role}`)}
                        </span>
                      ))}
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </main>
      <Footer />
    </div>
  );
}
