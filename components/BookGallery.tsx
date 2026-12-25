'use client';

import { useCallback, useEffect, useRef, useState } from 'react';

/**
 * "Look inside" gallery for a book page.
 *
 * Images are ordered: cover first, then whatever `gallery_photos` holds
 * (conventionally the back cover, then one or two interior pages).
 * With a single image this renders as a plain cover: no arrows, no
 * thumbnail strip, only the click-to-enlarge lightbox.
 *
 * A gallery image that fails to load is dropped, so a missing file never
 * shows as a broken thumbnail. The cover always stays.
 */

interface BookGalleryProps {
  title: string;
  cover: string;
  gallery?: string[];
}

// Position-based labels, used for alt text and thumbnail tooltips.
function labelFor(index: number, total: number, title: string) {
  if (index === 0) return `${title} — front cover`;
  if (index === 1 && total > 1) return `${title} — back cover`;
  return `${title} — inside the book (${index - 1})`;
}

export default function BookGallery({ title, cover, gallery }: BookGalleryProps) {
  const [failed, setFailed] = useState<Set<string>>(() => new Set());
  const images = [cover, ...(gallery ?? []).filter((src) => src && !failed.has(src))].filter(Boolean);
  const hasMultiple = images.length > 1;

  const [index, setIndex] = useState(0);
  const current = Math.min(index, images.length - 1);

  const markFailed = useCallback(
    (src: string) => {
      if (src === cover) return;
      setFailed((prev) => (prev.has(src) ? prev : new Set(prev).add(src)));
    },
    [cover]
  );
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const touchStartX = useRef<number | null>(null);

  const go = useCallback(
    (delta: number) => setIndex((i) => (i + delta + images.length) % images.length),
    [images.length]
  );

  // Arrow keys drive the gallery whenever the lightbox is open; Escape closes it.
  useEffect(() => {
    if (!lightboxOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setLightboxOpen(false);
      if (e.key === 'ArrowRight') go(1);
      if (e.key === 'ArrowLeft') go(-1);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [lightboxOpen, go]);

  // Don't let the page scroll behind the lightbox
  useEffect(() => {
    if (!lightboxOpen) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = previous;
    };
  }, [lightboxOpen]);

  const handleTouchStart = (e: React.TouchEvent) => {
    touchStartX.current = e.touches[0].clientX;
  };

  const handleTouchEnd = (e: React.TouchEvent) => {
    if (touchStartX.current === null) return;
    const diff = touchStartX.current - e.changedTouches[0].clientX;
    if (hasMultiple && Math.abs(diff) > 40) go(diff > 0 ? 1 : -1);
    touchStartX.current = null;
  };

  const thumbnails = (variant: 'page' | 'lightbox') => (
    <div className="book-gallery-thumbs" style={styles.thumbStrip}>
      {images.map((src, i) => (
        <button
          key={`${variant}-${src}-${i}`}
          type="button"
          className="book-gallery-thumb"
          title={labelFor(i, images.length, title)}
          aria-label={labelFor(i, images.length, title)}
          aria-current={i === index}
          onClick={() => setIndex(i)}
          style={{
            ...styles.thumbButton,
            borderColor: i === current ? '#AC3737' : 'transparent',
            opacity: i === current ? 1 : 0.6,
          }}
        >
          <img className="book-gallery-thumb-image" src={src} alt="" onError={() => markFailed(src)} />
        </button>
      ))}
    </div>
  );

  return (
    <div style={styles.wrapper}>
      <div
        className="book-gallery-main"
        style={styles.mainFrame}
        onTouchStart={handleTouchStart}
        onTouchEnd={handleTouchEnd}
      >
        <img
          className="book-gallery-image"
          src={images[current]}
          onError={() => markFailed(images[current])}
          alt={labelFor(current, images.length, title)}
          onClick={() => setLightboxOpen(true)}
        />

        {hasMultiple && (
          <>
            <button
              type="button"
              className="book-gallery-arrow book-gallery-arrow-left"
              aria-label="Previous image"
              onClick={() => go(-1)}
            >
              &#8249;
            </button>
            <button
              type="button"
              className="book-gallery-arrow book-gallery-arrow-right"
              aria-label="Next image"
              onClick={() => go(1)}
            >
              &#8250;
            </button>
          </>
        )}
      </div>

      {hasMultiple && thumbnails('page')}

      {lightboxOpen && (
        <div style={styles.lightboxOverlay} onClick={() => setLightboxOpen(false)}>
          <div style={styles.lightboxContent} onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              style={styles.lightboxClose}
              aria-label="Close"
              onClick={() => setLightboxOpen(false)}
            >
              ✕
            </button>
            <div
              style={styles.lightboxMain}
              onTouchStart={handleTouchStart}
              onTouchEnd={handleTouchEnd}
            >
              {hasMultiple && (
                <button
                  type="button"
                  style={styles.lightboxArrow}
                  aria-label="Previous image"
                  onClick={() => go(-1)}
                >
                  &#8249;
                </button>
              )}
              <div className="book-gallery-lightbox-frame">
                <img
                  className="book-gallery-lightbox-image"
                  src={images[current]}
                  onError={() => markFailed(images[current])}
                  alt={labelFor(current, images.length, title)}
                />
              </div>
              {hasMultiple && (
                <button
                  type="button"
                  style={styles.lightboxArrow}
                  aria-label="Next image"
                  onClick={() => go(1)}
                >
                  &#8250;
                </button>
              )}
            </div>
            {hasMultiple && thumbnails('lightbox')}
          </div>
        </div>
      )}
    </div>
  );
}

const styles: { [key: string]: React.CSSProperties } = {
  wrapper: { display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px', width: '100%' },
  // Frame and image sizing live in globals.css so the fixed book proportion
  // and the responsive widths stay in one place
  mainFrame: { position: 'relative', lineHeight: 0 },
  // Thumbnail sizing lives in globals.css so it can shrink to fit the column
  thumbStrip: { display: 'flex', flexWrap: 'wrap', justifyContent: 'center', maxWidth: '100%' },
  thumbButton: {
    padding: 0,
    background: 'none',
    border: '2px solid transparent',
    borderRadius: '3px',
    cursor: 'pointer',
    lineHeight: 0,
    transition: 'opacity 0.15s, border-color 0.15s',
  },
  lightboxOverlay: {
    position: 'fixed',
    inset: 0,
    backgroundColor: 'rgba(0,0,0,0.85)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    padding: '20px',
  },
  lightboxContent: {
    position: 'relative',
    display: 'flex',
    flexDirection: 'column',
    alignItems: 'center',
    gap: '16px',
    maxWidth: '90vw',
    maxHeight: '90vh',
  },
  lightboxClose: {
    alignSelf: 'flex-end',
    background: 'none',
    border: 'none',
    color: 'white',
    fontSize: '28px',
    cursor: 'pointer',
    lineHeight: 1,
    padding: '4px 8px',
  },
  lightboxMain: { display: 'flex', alignItems: 'center', gap: '12px' },
  lightboxArrow: {
    background: 'none',
    border: 'none',
    color: 'white',
    fontSize: '56px',
    lineHeight: 1,
    cursor: 'pointer',
    userSelect: 'none',
    padding: '0 8px',
    opacity: 0.8,
  },
};
