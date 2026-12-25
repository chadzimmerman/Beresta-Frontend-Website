'use client';

import Link from 'next/link';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import '@/styles/book-details.css';

export default function BookBreadcrumbs({ title }: { title: string }) {
  const { t } = useTranslation() as { t: (key: string) => string };

  return (
    <nav className="bd-breadcrumbs" aria-label={t('bookDetails.breadcrumb')}>
      <ol>
        <li>
          <Link href="/">{t('bookDetails.home')}</Link>
        </li>
        <li>
          <Link href="/books">{t('bookDetails.books')}</Link>
        </li>
        <li>
          <span aria-current="page">{title}</span>
        </li>
      </ol>
    </nav>
  );
}
