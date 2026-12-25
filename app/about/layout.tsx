import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'About Beresta Press | Independent Publisher of Translated Literature',
  description:
    'Beresta Press publishes rare and untranslated works in English: Japanese yokai, Slavic folklore, philosophy, history, fairy tales, and Orthodox texts.',
  alternates: { canonical: '/about' },
  openGraph: { url: 'https://berestapress.com/about', type: 'website' },
};

export default function AboutLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
