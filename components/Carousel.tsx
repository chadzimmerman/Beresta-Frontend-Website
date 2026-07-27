'use client';

import { useEffect, useMemo, useState, useRef, useCallback } from 'react';
import { useTranslation } from 'react-i18next';
import Link from 'next/link';

export interface CarouselBook {
  id: number;
  slug: string;
  title: string;
  cover_photo: string;
  carousel_category?: string | null;
}

const CATEGORY_ORDER = ['japanese', 'russian', 'saints', 'philosophy'];

function interleaveByCategory(books: CarouselBook[]): CarouselBook[] {
  if (books.length === 0) return [];
  const buckets: Record<string, CarouselBook[]> = { japanese: [], russian: [], saints: [], philosophy: [] };
  books.forEach((book) => {
    const cat = book.carousel_category ?? 'philosophy';
    (buckets[cat] ?? buckets['philosophy']).push(book);
  });
  const result: CarouselBook[] = [];
  const maxLen = Math.max(...CATEGORY_ORDER.map((cat) => buckets[cat].length));
  for (let i = 0; i < maxLen; i++) {
    CATEGORY_ORDER.forEach((cat) => {
      if (buckets[cat][i]) result.push(buckets[cat][i]);
    });
  }
  return result;
}

function getVisibleCount(): number {
  if (typeof window === 'undefined') return 5;
  if (window.innerWidth >= 1024) return 5;
  if (window.innerWidth >= 768) return 3;
  return 2;
}

export default function Carousel({ books: initialBooks }: { books: CarouselBook[] }) {
  const { t } = useTranslation() as { t: (key: string) => string };
  // Memoized: a fresh array each render would retrigger the measure effect below
  const books = useMemo(() => interleaveByCategory(initialBooks), [initialBooks]);
  const [itemWidth, setItemWidth] = useState(0);
  const [visibleCount, setVisibleCount] = useState(getVisibleCount());
  const [itemIndex, setItemIndex] = useState(visibleCount);
  const [animating, setAnimating] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const measure = useCallback(() => {
    if (!containerRef.current) return;
    const vc = getVisibleCount();
    setVisibleCount(vc);
    setItemWidth(containerRef.current.clientWidth / vc);
  }, []);

  useEffect(() => {
    measure();
    window.addEventListener('resize', measure);
    return () => window.removeEventListener('resize', measure);
  }, [measure, books]);

  useEffect(() => {
    setItemIndex(visibleCount);
  }, [visibleCount]);

  const goNext = () => {
    if (animating || books.length === 0) return;
    setAnimating(true);
    setItemIndex((i) => i + 1);
  };

  const goPrev = () => {
    if (animating || books.length === 0) return;
    setAnimating(true);
    setItemIndex((i) => i - 1);
  };

  const handleTransitionEnd = (e: React.TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget) return;
    if (itemIndex >= books.length + visibleCount) {
      setAnimating(false);
      setItemIndex(visibleCount);
      return;
    }
    if (itemIndex <= 0) {
      setAnimating(false);
      setItemIndex(books.length);
      return;
    }
    setAnimating(false);
  };

  if (books.length === 0) return null;

  const clonesBefore = books.slice(-visibleCount);
  const clonesAfter = books.slice(0, visibleCount);
  const extended = [...clonesBefore, ...books, ...clonesAfter];
  const translateX = -itemIndex * itemWidth;

  return (
    <div className="trending-books-container">
      <h2 className="trending-title">{t('trendingBooks.title')}</h2>
      <div className="carousel-container">
        <button className="arrow-button left" onClick={goPrev} aria-label="Previous">
          &#8249;
        </button>
        <div style={{ overflow: 'hidden', flex: 1 }} ref={containerRef}>
          <div
            style={{
              display: 'flex',
              transform: `translateX(${translateX}px)`,
              transition: animating ? 'transform 0.4s ease' : 'none',
            }}
            onTransitionEnd={handleTransitionEnd}
          >
            {extended.map((book, index) => (
              <div
                key={`${book.id}-${index}`}
                style={{
                  // Falls back to a fraction of the row until the container is
                  // measured, so the server-rendered HTML lays out correctly
                  // instead of collapsing to zero width and then jumping
                  flex: `0 0 ${itemWidth ? `${itemWidth}px` : `${100 / visibleCount}%`}`,
                  padding: '0 10px',
                  margin: '0',
                  boxSizing: 'border-box',
                }}
                className="carousel-item"
              >
                <Link href={`/book/${book.slug}`}>
                  <img
                    src={book.cover_photo}
                    alt={book.title}
                    loading={index < visibleCount * 2 ? 'eager' : 'lazy'}
                    decoding="async"
                    style={{
                      width: '100%',
                      height: 'auto',
                      aspectRatio: 'var(--book-page-ratio)',
                      objectFit: 'contain',
                      borderRadius: '4px',
                      boxShadow: '0 4px 16px rgba(0,0,0,0.18)',
                      display: 'block',
                    }}
                  />
                </Link>
              </div>
            ))}
          </div>
        </div>
        <button className="arrow-button right" onClick={goNext} aria-label="Next">
          &#8250;
        </button>
      </div>
      <div className="carousel-see-all-wrapper">
        <Link href="/books" className="carousel-see-all">
          See all books
        </Link>
      </div>
    </div>
  );
}
