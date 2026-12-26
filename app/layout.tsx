import type { Metadata } from 'next';
import { Inknut_Antiqua, Lora } from 'next/font/google';
import { Analytics } from '@vercel/analytics/next';
import Providers from '@/components/Providers';
import { personId } from '@/lib/authors';
import '@/styles/globals.css';
import '@/styles/header.css';

// Fonts are self-hosted by next/font; the CSS reads them through these variables.
const inknut = Inknut_Antiqua({
  weight: ['300', '400', '500', '600', '700', '800', '900'],
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-inknut',
});

const lora = Lora({
  weight: ['400', '500', '600', '700'],
  style: ['normal', 'italic'],
  subsets: ['latin', 'cyrillic'],
  display: 'swap',
  variable: '--font-lora',
});

// Canonical URLs are set per page. Each page sets its own, so none is inherited here.
export const metadata: Metadata = {
  metadataBase: new URL('https://berestapress.com'),
  title: 'Beresta Press | Independent Literary Publisher of Eastern Thought & Folklore',
  description:
    'Beresta Press (Beresta Literary Press) is an independent publisher bringing rare and untranslated works into English: Japanese yokai and Slavic folklore, philosophy, history, fairy tales, and Orthodox Christian texts. Purchase signed author copies directly or find our books on Amazon.',
  openGraph: {
    siteName: 'Beresta Press',
    type: 'website',
  },
};

// schema.org Organization + WebSite — tells Google that "Beresta Press",
// "Beresta Literary Press", and berestapress.com are the same entity
const orgJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': 'https://berestapress.com/#organization',
  name: 'Beresta Press',
  alternateName: ['Beresta Literary Press', 'berestapress'],
  url: 'https://berestapress.com',
  logo: 'https://berestapress.com/assets/logo-site.png',
  description:
    'Independent literary publisher bringing rare and untranslated works into English — Japanese yokai and Slavic folklore, philosophy, history, fairy tales, and Orthodox Christian texts.',
  founder: [{ '@id': personId('chad-zimmerman') }, { '@id': personId('svetlana-zimmerman') }],
};

const websiteJsonLd = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': 'https://berestapress.com/#website',
  name: 'Beresta Press',
  alternateName: 'Beresta Literary Press',
  url: 'https://berestapress.com',
  publisher: { '@id': 'https://berestapress.com/#organization' },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: 'https://berestapress.com/search?q={search_term_string}',
    },
    'query-input': 'required name=search_term_string',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={`${inknut.variable} ${lora.variable}`}>
      <head>
        <link rel="icon" href="/assets/logo-site-letters.png" type="image/png" />
        <link rel="apple-touch-icon" href="/assets/logo-site-letters.png" />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(orgJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
      </head>
      <body>
        <Providers>{children}</Providers>
        <Analytics />
      </body>
    </html>
  );
}
