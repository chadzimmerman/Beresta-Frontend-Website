'use client';

import Link from 'next/link';
import AltHeader from '@/components/AltHeader';
import Footer from '@/components/Footer';
import { useTranslation } from 'react-i18next';
import '@/lib/i18n';
import '@/styles/author.css';
import { AUTHORS } from '@/lib/authors';

export default function AboutPage() {
  const { t } = useTranslation() as { t: (key: string) => string };
  return (
    <div className="about-page">
      <AltHeader />
      <div className="about-container">
        <img
          src="/assets/chad-and-svetlana-zimmerman.webp"
          alt="Chad and Svetlana Zimmerman, founders of Beresta Press"
          width={1066}
          height={1600}
          className="about-cover-image"
        />
        <div className="about-content-column">
          <div className="about-title-section">
            <h1 className="about-main-title">{t('aboutUs.mainTitle')}</h1>
            <h3 className="about-section-title">{t('aboutUs.ourStoryTitle')}</h3>
            <p className="about-section-text">{t('aboutUs.description')}</p>
            <h3 className="about-section-title">{t('aboutUs.ourJourneyTitle')}</h3>
            {t('aboutUs.ourJourney').split('\n\n').map((para: string, i: number) => (
              <p key={i} className="about-section-text">{para}</p>
            ))}
          </div>
          <section className="about-people-section" aria-labelledby="about-people-heading">
            <h3 id="about-people-heading" className="about-section-title">{t('aboutUs.peopleTitle')}</h3>
            <ul className="about-people-grid">
              {AUTHORS.map((author) => (
                <li key={author.slug}>
                  <Link href={`/author/${author.slug}`} className="about-person-card">
                    <span className="about-person-name">{t(`authors.${author.i18nKey}.name`)}</span>
                    <span className="about-person-role">{t(`authors.${author.i18nKey}.role`)}</span>
                    <span className="about-person-short">{t(`authors.${author.i18nKey}.shortBio`)}</span>
                    <span className="about-person-more">{t('aboutUs.readMore')}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
      <Footer />
    </div>
  );
}
