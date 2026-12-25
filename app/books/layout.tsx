import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'All Books | Beresta Press',
  description:
    'The complete Beresta Press catalog of translated and untranslated works: Orthodox theology, Russian literature in translation, Japanese and Slavic folklore, and language-learning titles.',
  alternates: { canonical: '/books' },
};

export default function BooksLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
