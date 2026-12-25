'use client';

import { Fragment, type ReactNode } from 'react';
import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import '@/styles/book-details.css';
import MailingList from './MailingList';
import { findAuthor, splitNames } from '@/lib/authors';

export interface BookDetailsBook {
  title: string;
  authors?: string | null;
  translators?: string | null;
  illustrators?: string | null;
  original_language?: string | null;
  translation_language?: string | null;
  publication_date?: string | null;
  page_count?: number | null;
  isbn?: string | null;
  book_size?: string | null;
  tags?: string[] | null;
}

export interface RelatedBook {
  slug: string;
  title: string;
  authors: string | null;
  cover_photo: string | null;
}

interface BookDetailsProps {
  book: BookDetailsBook;
  related: RelatedBook[];
}

// Parses YYYY-MM-DD as a local date so the day does not shift in other time zones.
function formatDate(value: string, locale: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value.trim());
  if (!match) return value;
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) {
    return value;
  }
  return new Intl.DateTimeFormat(locale, { year: 'numeric', month: 'long', day: 'numeric' }).format(date);
}

export default function BookDetails({ book, related }: BookDetailsProps) {
  const { t, i18n } = useTranslation() as { t: (key: string) => string; i18n: { language: string } };
  const locale = i18n.language === 'ru' ? 'ru-RU' : 'en-US';

  const rows: { label: string; value: ReactNode }[] = [];
  const addText = (label: string, value: string | number | null | undefined) => {
    if (value === null || value === undefined) return;
    const text = String(value).trim();
    if (text) rows.push({ label, value: text });
  };

  // Names that match a known author link to that author's page; others stay plain text
  const addPeople = (label: string, value: string | null | undefined) => {
    const names = splitNames(value);
    if (names.length === 0) return;
    rows.push({
      label,
      value: names.map((name, i) => {
        const author = findAuthor(name);
        return (
          <Fragment key={`${name}-${i}`}>
            {i > 0 && ', '}
            {author ? <Link href={`/author/${author.slug}`}>{name}</Link> : name}
          </Fragment>
        );
      }),
    });
  };

  addPeople(t('bookDetails.author'), book.authors);
  addPeople(t('bookDetails.translator'), book.translators);
  addPeople(t('bookDetails.illustrator'), book.illustrators);
  addText(t('bookDetails.originalLanguage'), book.original_language);
  addText(t('bookDetails.translationLanguage'), book.translation_language);
  if (book.publication_date) {
    addText(t('bookDetails.publicationDate'), formatDate(book.publication_date, locale));
  }
  addText(t('bookDetails.pages'), book.page_count);
  addText(t('bookDetails.isbn'), book.isbn);
  addText(t('bookDetails.size'), book.book_size);

  const tags = (book.tags ?? []).filter((tag) => tag && tag.trim());
  if (tags.length > 0) {
    rows.push({
      label: t('bookDetails.categories'),
      value: tags.map((tag, i) => (
        <Fragment key={tag}>
          {i > 0 && ', '}
          <Link href={`/category/${encodeURIComponent(tag)}`}>{tag}</Link>
        </Fragment>
      )),
    });
  }

  return (
    <div className="bd-root">
      <section className="bd-section" aria-labelledby="bd-details-heading">
        <h2 id="bd-details-heading" className="bd-heading">{t('bookDetails.detailsTitle')}</h2>
        <dl className="bd-details">
          {rows.map((row) => (
            <div key={row.label} className="bd-row">
              <dt>{row.label}</dt>
              <dd>{row.value}</dd>
            </div>
          ))}
        </dl>
      </section>

      {related.length > 0 && (
        <section className="bd-section" aria-labelledby="bd-related-heading">
          <h2 id="bd-related-heading" className="bd-heading">{t('bookDetails.relatedTitle')}</h2>
          <ul className="bd-related-grid">
            {related.map((item) => (
              <li key={item.slug}>
                <Link href={`/book/${item.slug}`} className="bd-related-card">
                  {item.cover_photo && (
                    <img
                      src={item.cover_photo}
                      alt={item.title}
                      width={300}
                      height={425}
                      loading="lazy"
                      decoding="async"
                      className="bd-related-cover"
                    />
                  )}
                  <span className="bd-related-title">{item.title}</span>
                  {item.authors && <span className="bd-related-author">{item.authors}</span>}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      )}

      <section className="bd-section bd-newsletter">
        <MailingList />
      </section>
    </div>
  );
}
