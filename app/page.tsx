import { createClient } from '@supabase/supabase-js';
import type { Metadata } from 'next';
import Header from '@/components/Header';
import Banner from '@/components/Banner';
import Carousel, { type CarouselBook } from '@/components/Carousel';
import About from '@/components/About';
import MailingList from '@/components/MailingList';
import Contact from '@/components/Contact';
import Footer from '@/components/Footer';
import HashScroll from '@/components/HashScroll';

// Books are fetched here on the server rather than in the browser, so they
// arrive inside the HTML and the covers start downloading immediately.
export const revalidate = 3600;

// The carousel is a shop window, not the catalog. Capping it keeps the
// homepage payload flat as the catalog grows; /books has the rest.
const CAROUSEL_LIMIT = 12;

export const metadata: Metadata = {
  alternates: { canonical: '/' },
  openGraph: { url: 'https://berestapress.com' },
};

export default async function Home() {
  const supabase = createClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data } = await supabase
    .from('books')
    .select('id, slug, title, cover_photo, carousel_category')
    .order('created_at', { ascending: false })
    .limit(CAROUSEL_LIMIT);

  return (
    <div>
      <HashScroll />
      <Header />
      <Banner />
      <Carousel books={(data ?? []) as CarouselBook[]} />
      <About />
      <MailingList />
      <Contact />
      <Footer />
    </div>
  );
}
