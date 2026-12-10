import { useCallback, useEffect, useRef, useState } from 'react';
import OpeningScreen from './components/OpeningScreen';
import ScratchCountdown from './components/ScratchCountdown';

const MAPS_QUERY =
  'House Number 26, Bana Enclave, New Friends Colony, Sector 23, Sanjay Nagar, Ghaziabad';
const MAPS_URL = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
  MAPS_QUERY
)}`;
const MAPS_EMBED_URL = `https://www.google.com/maps?q=${encodeURIComponent(
  'Bana Enclave, Sector 23, Sanjay Nagar, Ghaziabad'
)}&output=embed`;

function spawnPetal() {
  const petal = document.createElement('span');
  petal.className = 'petal';
  const left = Math.random() * 100;
  const duration = 6.5 + Math.random() * 4.5;
  const scale = 0.75 + Math.random() * 0.65;
  petal.style.left = `${left}vw`;
  petal.style.animationDuration = `${duration}s`;
  petal.style.transform = `scale(${scale})`;
  document.body.appendChild(petal);
  window.setTimeout(() => petal.remove(), duration * 1000 + 200);
}

function launchPetals(count) {
  for (let i = 0; i < count; i += 1) {
    window.setTimeout(spawnPetal, i * 110);
  }
}

export default function App() {
  const [opened, setOpened] = useState(false);
  const [showScrollHint, setShowScrollHint] = useState(false);
  const audioRef = useRef(null);
  const wasPlayingBeforeHideRef = useRef(false);

  const startMusic = useCallback(() => {
    const audio = audioRef.current;
    if (!audio) return;
    audio.volume = 0.5;
    audio.play().catch(() => {
      // Autoplay might be blocked if audio fails to load
    });
  }, []);

  const completeOpen = useCallback(() => {
    document.documentElement.classList.remove('invite-locked');
    document.body.classList.remove('invite-locked');
    setOpened(true);
    launchPetals(22);

    window.setTimeout(() => {
      if (window.scrollY <= 40) {
        setShowScrollHint(true);
      }
    }, 1200);
  }, []);

  // Continuous gentle petals after opening
  useEffect(() => {
    if (!opened) return;
    const interval = window.setInterval(spawnPetal, 1900);
    return () => window.clearInterval(interval);
  }, [opened]);

  // Auto-hide scroll hint on scroll or after 7s
  useEffect(() => {
    if (!showScrollHint) return;
    const onScroll = () => {
      if (window.scrollY > 40) {
        setShowScrollHint(false);
      }
    };
    const timer = window.setTimeout(() => setShowScrollHint(false), 7000);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener('scroll', onScroll);
    };
  }, [showScrollHint]);

  // Pause music when tab is hidden
  useEffect(() => {
    const onVisibilityChange = () => {
      const audio = audioRef.current;
      if (!audio) return;
      if (document.hidden) {
        wasPlayingBeforeHideRef.current = !audio.paused;
        audio.pause();
      } else if (wasPlayingBeforeHideRef.current && opened) {
        audio.play().catch(() => {});
      }
    };
    document.addEventListener('visibilitychange', onVisibilityChange);
    return () =>
      document.removeEventListener('visibilitychange', onVisibilityChange);
  }, [opened]);

  // IntersectionObserver for .reveal sections
  useEffect(() => {
    const elements = document.querySelectorAll('.reveal');
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add('visible');
          }
        });
      },
      { threshold: 0.15 }
    );
    elements.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  const handleNavClick = () => {
    if (opened) {
      launchPetals(4);
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        preload="auto"
        loop
        src="https://aahvan.online/_asset/c2Frc2hpLXlhc2g/assets/bmusic.MP3"
      />

      <OpeningScreen onOpened={{ startMusic, completeOpen }} />

      {/* Desktop Sticky Nav */}
      <nav className="nav container" aria-label="Primary navigation">
        <a href="#home" className="nav-brand" onClick={handleNavClick}>
          Namkaran Ceremony
        </a>
        <div className="nav-links">
          <a href="#invite" onClick={handleNavClick}>
            Invite
          </a>
          <a href="#couple" onClick={handleNavClick}>
            Family
          </a>
          <a href="#events" onClick={handleNavClick}>
            Events
          </a>
          <a href="#story" onClick={handleNavClick}>
            RSVP
          </a>
          <a href="#venue" className="nav-gold" onClick={handleNavClick}>
            Venue
          </a>
        </div>
      </nav>

      {/* Mobile Bottom Nav */}
      <nav className="bottom-nav" aria-label="Mobile navigation">
        <a href="#home" onClick={handleNavClick}>
          🏠 Home
        </a>
        <a href="#events" onClick={handleNavClick}>
          🪔 Events
        </a>
        <a href="#venue" onClick={handleNavClick}>
          📍 Venue
        </a>
      </nav>

      {/* Scroll Hint */}
      <div
        id="scrollHint"
        className={`scroll-hint${showScrollHint ? ' show' : ''}`}
        aria-hidden="true"
      >
        <span>Scroll Down</span>
        <div className="scroll-arrow">↓</div>
      </div>

      {/* Hero Section */}
      <header id="home" className="hero">
        <div className="hero-copy">
          <div className="small-label">NAMKARAN CEREMONY</div>
          <h1>
            Pratibha
            <span>&amp;</span>
            Diptesh
            <span className="daughter-line">
              Welcome Their Beloved Daughter
            </span>
          </h1>
          <p className="hero-sub">
            With the blessings of elders and loved ones, the Uniyal Family
            joyfully invites you to celebrate the auspicious Namkaran Ceremony of
            our little princess.
          </p>
        </div>
      </header>

      {/* Invite & Scratch-to-Reveal Countdown */}
      <section id="invite" className="section container reveal">
        <div className="panel">
          <div className="title">
            <div className="eyebrow">WITH DIVINE BLESSINGS</div>
            <h2>You Are Invited</h2>
            <p>
              Join us in showering love, warmth, and sacred blessings as we
              give our daughter her cherished name.
            </p>
          </div>

          <div className="blessing">
            <div className="blessing-card">
              <img
                src="/namkaran-cradle.jpg"
                alt="Decorated traditional Indian cradle for Namkaran Ceremony"
                className="blessing-img"
              />
              <h3>Namkaran</h3>
              <p>
                With hearts full of gratitude and joy, Pratibha &amp; Diptesh
                together with the Uniyal Family seek your gracious presence and
                blessings on Sunday, 13th December 2026 at 12:00 PM (Noon).
              </p>
            </div>

            <ScratchCountdown />
          </div>
        </div>
      </section>

      {/* Parents & Daughter Section */}
      <section id="couple" className="section container reveal">
        <div className="panel">
          <div className="title">
            <div className="eyebrow">A NEW BLESSING IN THE UNIYAL FAMILY</div>
            <h2>Parents &amp; Little Princess</h2>
          </div>

          <div className="couple-grid">
            <article className="person">
              <div className="photo-slot">
                <img
                  src="/parents-illustration.jpg"
                  alt="Pratibha and Diptesh"
                />
              </div>
              <div className="person-info">
                <span>PROUD PARENTS</span>
                <h3>Pratibha &amp; Diptesh</h3>
                <p>
                  Heartfelt gratitude &amp; warm welcome from the Uniyal Family
                </p>
              </div>
            </article>

            <div className="ring" aria-hidden="true">
              <img
                src="https://aahvan.online/_asset/c2Frc2hpLXlhc2g/assets/heart.png"
                alt=""
              />
            </div>

            <article className="person">
              <div className="photo-slot">
                <img
                  src="/baby-daughter.jpg"
                  alt="Beloved Daughter of Pratibha and Diptesh"
                />
              </div>
              <div className="person-info">
                <span>BLESSED DAUGHTER</span>
                <h3>Our Little Angel</h3>
                <p>
                  Beloved daughter of Pratibha &amp; Diptesh • Uniyal Family
                </p>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Events Schedule */}
      <section id="events" className="section container reveal">
        <div className="panel">
          <div className="title">
            <div className="eyebrow">CEREMONY SCHEDULE</div>
            <h2>Events</h2>
          </div>

          <div className="events single-day">
            <div className="day">
              <div className="day-head">
                <small>AUSPICIOUS CELEBRATION</small>
                <h3>Sunday — Dec 13, 2026</h3>
              </div>
              <div className="day-body">
                <div className="event">
                  <div className="event-time">11:30 AM</div>
                  <div>
                    <h4>Swagat &amp; Tilak</h4>
                    <p>
                      Warm welcome of family, friends, and elders with
                      traditional tilak.
                    </p>
                  </div>
                </div>

                <div className="event">
                  <div className="event-time">12:00 PM</div>
                  <div>
                    <h4>Namkaran Ceremony</h4>
                    <p>
                      Sacred naming ritual, Vedic prayers, and divine blessings
                      at noon time.
                    </p>
                  </div>
                </div>

                <div className="event">
                  <div className="event-time">1:00 PM</div>
                  <div>
                    <h4>Palna &amp; Ashirwad</h4>
                    <p>
                      Traditional cradle ceremony and showering blessings on our
                      baby girl.
                    </p>
                  </div>
                </div>

                <div className="event">
                  <div className="event-time">1:30 PM</div>
                  <div>
                    <h4>Preeti Bhoj (Lunch)</h4>
                    <p>
                      A joyful afternoon feast with family, laughter, and sweet
                      memories.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Family Blessings & RSVP */}
      <section id="story" className="section container reveal">
        <div className="panel">
          <div className="title">
            <div className="eyebrow">WITH WARMTH &amp; GRATITUDE</div>
            <h2>Uniyal Family &amp; RSVP</h2>
          </div>

          <div className="story-card">
            <span className="story-kicker">— A JOYFUL NEW BEGINNING —</span>
            <p>
              Tiny hands and tiny feet have brought boundless happiness into our
              home. As we celebrate the sacred Namkaran Ceremony of Pratibha
              &amp; Diptesh&apos;s daughter, your presence and blessings are the
              most precious gifts we could ask for.
            </p>
            <div className="rsvp-badges" aria-label="RSVP Hosts">
              <span className="rsvp-pill">Mrs. Usha Uniyal</span>
              <span className="rsvp-pill">Mr. Ramesh Uniyal</span>
              <span className="rsvp-pill">Mr. Pradeep Uniyal</span>
            </div>
          </div>
        </div>
      </section>

      {/* Venue & Map */}
      <section id="venue" className="section container reveal">
        <div className="panel">
          <div className="title">
            <div className="eyebrow">JOIN US AT</div>
            <h2>Venue</h2>
          </div>

          <div className="venue-grid">
            <div className="venue-card">
              <h3>Location</h3>
              <div className="venue-line">
                📍 House Number 26, Bana Enclave, New Friends Colony, Sector 23,
                Sanjay Nagar, Ghaziabad
              </div>
              <div className="venue-line">
                📅 Sunday, Dec 13, 2026 • 12:00 PM (Noon)
              </div>
              <div className="venue-line">
                🪔 Uniyal Family • Pratibha &amp; Diptesh&apos;s Daughter
                Namkaran Ceremony
              </div>
              <div className="venue-line">
                🙏 RSVP: Mrs. Usha Uniyal, Mr. Ramesh Uniyal, Mr. Pradeep Uniyal
              </div>
              <a
                href={MAPS_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary"
              >
                Open Google Maps
              </a>
            </div>

            <div className="map">
              <iframe
                title="Namkaran Ceremony Venue Map"
                src={MAPS_EMBED_URL}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Final Banner */}
      <section className="container final reveal">
        <span>With Love</span>
        <h2>Awaiting Your Presence</h2>
        <p>
          Your blessings and presence will make this Namkaran Ceremony truly
          complete for our little daughter and the entire Uniyal Family.
        </p>
        <a href="#home" className="btn btn-light" onClick={handleNavClick}>
          Back to Top
        </a>
      </section>

      {/* Footer */}
      <footer className="footer container">
        <span>
          Pratibha &amp; Diptesh&apos;s Daughter • Namkaran Ceremony
        </span>
        <span>
          Dec 13, 2026 • Bana Enclave, Sanjay Nagar, Ghaziabad
        </span>
      </footer>
    </>
  );
}
