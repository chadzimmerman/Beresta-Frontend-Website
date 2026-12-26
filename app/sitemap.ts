import { createClient } from '@supabase/supabase-js';
import type { MetadataRoute } from 'next';
import { AUTHORS } from '@/lib/authors';
import { RETIRED_CATEGORIES } from '@/lib/categories';

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  // The books table has no updated_at column, so book URLs carry no lastModified.
  const { data: books } = await supabase.from('books').select('slug, tags');

  const validBooks = (books ?? []).filter(
    (book): book is { slug: string; tags: string[] | null } =>
      typeof book.slug === 'string' && book.slug.length > 0
  );

  const bookUrls = validBooks.map((book) => ({
    url: `https://berestapress.com/book/${book.slug}`,
    priority: 0.9,
    changeFrequency: 'monthly' as const,
  }));

  const tags = new Set<string>();
  for (const book of validBooks) {
    for (const tag of Array.isArray(book.tags) ? book.tags : []) {
      if (typeof tag === 'string' && tag.trim().length > 0) tags.add(tag);
    }
  }

  const categoryUrls = [...tags]
    .filter((tag) => !RETIRED_CATEGORIES.includes(tag))
    .sort()
    .map((tag) => ({
      url: `https://berestapress.com/category/${encodeURIComponent(tag)}`,
      priority: 0.7,
      changeFrequency: 'weekly' as const,
    }));

  return [
    { url: 'https://berestapress.com', priority: 1.0, changeFrequency: 'weekly' },
    { url: 'https://berestapress.com/books', priority: 0.9, changeFrequency: 'weekly' },
    { url: 'https://berestapress.com/about', priority: 0.8, changeFrequency: 'monthly' },
    { url: 'https://berestapress.com/faq', priority: 0.6, changeFrequency: 'monthly' },
    ...AUTHORS.map((author) => ({
      url: `https://berestapress.com/author/${author.slug}`,
      priority: 0.7,
      changeFrequency: 'monthly' as const,
    })),
    ...bookUrls,
    ...categoryUrls,
  ];
}
