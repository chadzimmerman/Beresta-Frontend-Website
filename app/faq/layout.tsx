import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'FAQ | Beresta Press',
  description:
    'Answers about ordering signed copies from Beresta Press, shipping, and finding our translated books on Amazon.',
  alternates: { canonical: '/faq' },
};

export default function FaqLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
