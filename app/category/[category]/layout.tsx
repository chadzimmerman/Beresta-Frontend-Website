import type { Metadata } from 'next';
import { SITE_URL } from '@/lib/seo';

function safeDecode(value: string): string {
  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
}

export async function generateMetadata(
  props: { params: Promise<{ category: string }> }
): Promise<Metadata> {
  const { category: raw } = await props.params;
  const category = safeDecode(raw);
  const Category = category.charAt(0).toUpperCase() + category.slice(1);
  const path = `/category/${encodeURIComponent(category)}`;

  return {
    title: `${Category} Books | Beresta Press`,
    description: `Books in ${category} from Beresta Press, an independent publisher of rare and untranslated works. Browse our ${category} titles and order signed copies.`,
    alternates: { canonical: path },
    openGraph: { type: 'website', url: `${SITE_URL}${path}` },
  };
}

export default function CategoryLayout({ children }: { children: React.ReactNode }) {
  return <>{children}</>;
}
