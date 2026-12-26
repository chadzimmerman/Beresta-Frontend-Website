'use client';

import { useContext, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { toast } from 'react-toastify';
import { supabase } from '@/lib/supabaseClient';
import AltHeader from './AltHeader';
import BookGallery from './BookGallery';
import Footer from './Footer';
import { CartContext } from './Providers';

interface Book {
  id: number;
  slug: string;
  title: string;
  subtitle: string;
  authors: string;
  translators: string;
  price: number;
  description: string;
  cover_photo: string;
  isbn: string;
  illustrators?: string;
  amazon_link: string | null;
  is_autographed_available: boolean;
  autographed_price?: number;
  status: 'available' | 'upcoming';
  anticipated_release_date?: string | null;
  gallery_photos?: string[];
  inventory?: number | null;
  page_count?: number | null;
}

const AMAZON_STORE =
  'https://www.amazon.com/stores/Chad-Michael-Zimmerman/author/B093YNBZX3?ref=sr_ntt_srch_lnk_3&qid=1759242462&sr=1-3&isDramIntegrated=true&shoppingPortalEnabled=true&ccs_id=c0969932-854f-468b-a234-26f687fa5ebd';

export default function BookPageClient({
  book,
  breadcrumbs,
  extra,
}: {
  book: Book;
  breadcrumbs?: React.ReactNode;
  extra?: React.ReactNode;
}) {
  const { t, i18n } = useTranslation() as { t: (key: string) => string; i18n: any };
  const isRu = i18n.language === 'ru';
  const { cart, setCart } = useContext(CartContext);
  const [notifyEmail, setNotifyEmail] = useState('');
  const [notifySubmitted, setNotifySubmitted] = useState(false);

  const handleNotify = async () => {
    if (!notifyEmail) return;
    const { error } = await supabase
      .from('release_notifications')
      .insert({ email: notifyEmail, book_id: book.id });
    if (error && error.code !== '23505') {
      toast.error('Something went wrong. Please try again.');
    } else {
      setNotifySubmitted(true);
      toast.success("You'll be notified when this book is released!");
    }
  };

  const addToCart = (price?: number) => {
    const existing = cart.find((item) => item.id === book.id);
    if (existing && book.inventory != null && existing.quantity >= book.inventory) {
      toast.warn(`Only ${book.inventory} available!`);
      return;
    }
    const newItem = {
      id: book.id,
      title: book.title,
      price: Math.round((price ?? book.price) * 100),
      quantity: 1,
      inventory: book.inventory ?? undefined,
      // Server re-derives the real price from the DB; this flag picks which one
      autographed: price != null,
    };
    setCart((prev) => {
      const current = prev.find((item) => item.id === newItem.id);
      if (current) {
        if (book.inventory != null && current.quantity >= book.inventory) return prev;
        return prev.map((item) =>
          item.id === newItem.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, newItem];
    });
    toast.success(`${book.title} added to cart!`);
  };

  return (
    <div style={styles.page}>
      <AltHeader />
      {breadcrumbs}
      <div className="book-page-container" style={styles.container}>
        <div className="book-gallery-column" style={styles.coverColumn}>
          <BookGallery
            title={book.title}
            cover={book.cover_photo}
            gallery={book.gallery_photos}
          />
        </div>

        <div className="book-right-column" style={styles.rightColumn}>
          <div style={styles.titleSection}>
            <h1 style={{ ...styles.title, fontSize: isRu ? '30px' : '28px' }}>{book.title}</h1>
            {book.subtitle && <p style={{ ...styles.subtitle, fontSize: isRu ? '20px' : '18px' }}>{book.subtitle}</p>}
            {book.authors && <p style={{ ...styles.metaText, fontSize: isRu ? '17px' : '16px' }}>by {book.authors}</p>}
            {book.translators && (
              <p style={{ ...styles.metaText, fontSize: isRu ? '17px' : '16px' }}>Translators: {book.translators}</p>
            )}
          </div>

          <div style={styles.paperbackBox}>
            {book.status === 'upcoming' ? (
              <>
                <h2 style={styles.paperbackTitle}>Coming Soon</h2>
                {book.anticipated_release_date && (
                  <p style={{ ...styles.text, color: '#AC3737', fontWeight: 'bold', marginBottom: '6px' }}>
                    Expected:{' '}
                    {new Date(book.anticipated_release_date + 'T00:00:00').toLocaleDateString('en-US', {
                      month: 'long', day: 'numeric', year: 'numeric',
                    })}
                  </p>
                )}
                <p style={{ ...styles.text, marginBottom: '15px' }}>
                  This title is not yet available. Enter your email below and we'll notify you when it releases.
                </p>
                {notifySubmitted ? (
                  <p style={{ color: '#AC3737', fontWeight: 'bold' }}>✓ You're on the list!</p>
                ) : (
                  <div style={styles.notifyForm}>
                    <input
                      type="email"
                      placeholder="your@email.com"
                      value={notifyEmail}
                      onChange={(e) => setNotifyEmail(e.target.value)}
                      style={styles.notifyInput}
                    />
                    <button onClick={handleNotify} style={styles.notifyButton}>Notify Me</button>
                  </div>
                )}
              </>
            ) : (
              <>
                <h2 style={styles.paperbackTitle}>Paperback</h2>
                <div style={styles.infoContainer}>
                  <div style={styles.infoColumn}>
                    <p style={styles.infoLabel}>ISBN: <span style={styles.infoValue}>{book.isbn}</span></p>
                    <p style={styles.infoLabel}>List Price: <span style={styles.infoValue}>${book.price}</span></p>
                  </div>
                  <div style={styles.infoColumn}>
                    <p style={styles.infoLabel}>
                      Autographed Price:{' '}
                      <span style={styles.infoValue}>
                        {book.autographed_price ? `$${Number(book.autographed_price).toFixed(2)}` : 'N/A'}
                      </span>
                    </p>
                  </div>
                </div>
                {book.inventory != null && book.inventory > 0 && book.inventory < 8 && (
                  <p style={styles.lowStockBadge}>Only {book.inventory} left</p>
                )}
                {book.inventory === 0 && (
                  <p style={styles.outOfStockBadge}>Out of Stock — available on Amazon</p>
                )}
                <div style={styles.buttonContainer}>
                  <a
                    href={book.amazon_link ?? AMAZON_STORE}
                    style={styles.amazonButton}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    {t('bookPage.purchaseOnAmazon')}
                  </a>
                  {book.is_autographed_available && book.autographed_price != null && book.inventory !== 0 && (
                    <button style={styles.cartButton} onClick={() => addToCart(book.autographed_price!)}>
                      {t('bookPage.purchaseAutographedCopy')}
                    </button>
                  )}
                </div>
              </>
            )}
          </div>

          <div style={styles.bottomSection}>
            {book.description && (
              <div>
                <h3 style={{ ...styles.sectionTitle, fontSize: isRu ? '22px' : '20px' }}>Description</h3>
                <p style={{ ...styles.text, fontSize: isRu ? '17px' : '16px', lineHeight: isRu ? '1.8' : '1.6' }}>
                  {book.description}
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      {extra}
      <Footer />
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  page: { display: 'flex', flexDirection: 'column', minHeight: '100vh' },
  container: { display: 'flex', gap: '20px', padding: '0 20px 20px 20px', maxWidth: '1000px', margin: '0 auto', flex: 1 },
  coverColumn: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '10px', flexShrink: 0 },
  rightColumn: { flex: 1, display: 'flex', flexDirection: 'column', gap: '15px', fontFamily: 'inherit', marginTop: 0 },
  titleSection: { margin: 0, paddingTop: 0 },
  title: { fontSize: '28px', margin: '0 0 10px 0', lineHeight: 1 },
  subtitle: { fontSize: '18px', fontStyle: 'italic', margin: '0 0 10px 0' },
  text: { fontSize: '16px', margin: '5px 0', color: '#000000' },
  metaText: { fontSize: '16px', margin: '5px 0', color: '#A3A3A3' },
  paperbackBox: { border: '1px solid #ddd', borderRadius: '6px', padding: '18px', marginBottom: '15px', boxShadow: '0 2px 8px rgba(0,0,0,0.07)' },
  paperbackTitle: { color: '#AC3737', fontSize: '18px', margin: '0 0 10px 0' },
  infoContainer: { display: 'flex', gap: '20px', marginBottom: '15px' },
  infoColumn: { flex: 1, display: 'block' },
  infoLabel: { color: '#868686', fontSize: '16px', margin: '5px 0' },
  infoValue: { color: '#000000' },
  buttonContainer: { display: 'flex', gap: '10px', marginTop: '15px', justifyContent: 'center', fontFamily: 'inherit' },
  amazonButton: { flex: 1, backgroundColor: '#AC3737', color: 'white', padding: '20px 20px', textDecoration: 'none', fontSize: '16px', border: 'none', borderRadius: '5px', cursor: 'pointer', textAlign: 'center', fontFamily: 'inherit' },
  cartButton: { flex: 1, backgroundColor: '#AC3737', color: 'white', padding: '1px 20px', fontSize: '16px', fontFamily: 'inherit', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  bottomSection: { flex: 1 },
  sectionTitle: { fontSize: '20px', margin: '0 0 10px 0' },
  notifyForm: { display: 'flex', gap: '10px', marginTop: '10px' },
  notifyInput: { flex: 1, padding: '10px', fontSize: '16px', border: '1px solid #ccc', borderRadius: '5px', fontFamily: 'inherit' },
  notifyButton: { backgroundColor: '#AC3737', color: 'white', padding: '10px 20px', fontSize: '16px', fontFamily: 'inherit', border: 'none', borderRadius: '5px', cursor: 'pointer' },
  lowStockBadge: { color: '#AC3737', fontSize: '14px', fontWeight: 'bold', margin: '0 0 10px 0' },
  outOfStockBadge: { color: '#888', fontSize: '14px', fontStyle: 'italic', margin: '0 0 10px 0' },
};
