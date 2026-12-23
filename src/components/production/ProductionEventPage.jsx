'use client'

import Link from 'next/link';
import Navbar from '../shared/Navbar';
import Footer from '../shared/Footer';
import TournamentLogo from './TournamentLogo';
import { useTheme } from '../../hooks/useTheme';

const NAV_LINKS = [
  { href: '/production', label: 'All productions' },
  { href: '/',           label: 'Tech Portfolio' },
];

// No not-found branch: the page calls notFound() before rendering this.
export default function ProductionEventPage({ production }) {
  const { theme, toggleTheme } = useTheme();

  return (
    <>
      <Navbar theme={theme} toggleTheme={toggleTheme} navLinks={NAV_LINKS} />
      <main id="main" className="event-page" tabIndex={-1}>
        <div className="container">

          <div className="event-header">
            <Link href="/production" className="event-back"><span aria-hidden="true">← </span>All productions</Link>
            <TournamentLogo production={production} className="event-logo" />
            <p className="event-date">{production.date}</p>
            <h1 className="event-title">{production.event}</h1>
            <p className="event-role">{production.role}</p>
            {production.tech.length > 0 && <p className="tag-list">{production.tech.join(', ')}</p>}
          </div>

          {production.description && (
            <div className="event-body">
              <p className="event-description">{production.description}</p>
            </div>
          )}

          {production.photos.length > 0 && (
            <div className="event-gallery">
              <h2 className="event-gallery-title">Photos</h2>
              <ul className="gallery-grid">
                {production.photos.map((src, i) => (
                  <li key={`${i}-${src}`} className="gallery-item">
                    <a href={src} target="_blank" rel="noreferrer" className="gallery-link">
                      {/* eslint-disable-next-line @next/next/no-img-element -- a path typed in /admin (any size, may be off-site), sized by CSS */}
                      <img
                        src={src}
                        alt={`${production.event}, photo ${i + 1} of ${production.photos.length} (opens full size in a new tab)`}
                        className="gallery-img"
                        loading="lazy"
                        decoding="async"
                      />
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}

        </div>
      </main>
      <Footer />
    </>
  );
}
