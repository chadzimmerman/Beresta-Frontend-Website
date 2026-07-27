'use client';

import { useTranslation } from 'react-i18next';
import Link from 'next/link';

export default function Footer() {
  const { t } = useTranslation() as { t: (key: string) => string };

  return (
    <footer className="footer">
      <div className="footer-logo-copyright">
        {/* A real link, so it is keyboard reachable and can be opened in a new tab.
            The mark is decorative here: the wordmark beside it already names the press. */}
        <Link
          href="/"
          className="footer-brand"
          onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}
        >
          {/* Trimmed crop of beresta-logo.png: the original is a full A4 page whose
              ink covers only 45% of the height, so it renders tiny at small sizes */}
          <img src="/beresta-mark.png" alt="" className="footer-logo-image" />
          <h3 className="footer-logo">Beresta Literary Press</h3>
        </Link>
        <p className="footer-copyright">Copyright ©{new Date().getFullYear()}</p>
      </div>
      <nav className="footer-links">
        <Link href="/" onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}>
          {t('footer.home')}
        </Link>
        <Link href="/about" onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}>
          {t('footer.aboutUs')}
        </Link>
        <Link href="/faq" onClick={() => window.scrollTo({ top: 0, behavior: 'auto' })}>
          FAQ
        </Link>
        <a href="/#contact">{t('footer.contactUs')}</a>
      </nav>
    </footer>
  );
}
