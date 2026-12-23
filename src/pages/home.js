import { CONFIG, getArenaLiveStatus } from '../config.js';

export function renderHome(root) {
  const status = getArenaLiveStatus();
  const waHref = CONFIG.contact.whatsappHref;
  const ask = CONFIG.priceLabel;
  const [pc, ps5, racing] = CONFIG.devices;

  root.innerHTML = `
    <!-- Hero Section -->
    <section class="hero-section" data-controller-section="home">
      <div class="shell hero-layout">
        <div class="hero-copy">
          <h1 class="hero-title">${CONFIG.brand.heroTitleHtml}</h1>
          <p class="hero-tagline">${CONFIG.brand.tagline}</p>

          <button id="tilt-permission-btn" class="tilt-inline-link" type="button" hidden>
            Enable tilt
          </button>

          <div class="live-status-pill" aria-live="polite">
            <span id="live-status-dot" class="status-dot ${status.isOpen ? '' : 'is-closed'}" aria-hidden="true"></span>
            <span id="live-status-text">${status.statusText}</span>
          </div>

          <p class="section-lead">${CONFIG.brand.heroSummary}</p>

          <div class="hero-actions">
            <a href="${waHref}" class="btn btn-primary hero-book-btn" target="_blank" rel="noopener noreferrer">
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>Book a slot on WhatsApp</span>
            </a>
            <a href="/rates" class="btn btn-ghost" data-link>
              <span>Slot finder</span>
            </a>
          </div>

          <div class="hero-meta-strip" aria-label="Highlights">
            <div class="meta-datum">
              <span class="meta-datum-val">24h</span>
              <span class="meta-datum-key">Open daily</span>
            </div>
            <div class="meta-datum">
              <span class="meta-datum-val">${CONFIG.reviews.rating}</span>
              <span class="meta-datum-key">Google rating</span>
            </div>
            <div class="meta-datum">
              <span class="meta-datum-val">${CONFIG.reviews.count}</span>
              <span class="meta-datum-key">Google reviews</span>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone 1 (strictly between Hero and Rates) -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="lounge-interior,pc-zone,world-orbital"></div>
    </div>

    <!-- Scroll Section 1: Rates (Triangle Button) -->
    <section class="band controller-band" data-controller-section="rates">
      <div class="shell">
        <div class="band-rail hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle" aria-hidden="true"></span>
            <span>Rates and slot finder</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Rates on WhatsApp. Slot finder built in.</h2>
          <p class="section-lead" style="margin-top:13px;">
            Pick PC, PS5 or the racing simulator, then message us for current rates and open slots.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">${pc.name}</span>
              <span class="teaser-list-val">${ask}</span>
            </li>
            <li>
              <span class="teaser-list-label">${ps5.name}</span>
              <span class="teaser-list-val">${ask}</span>
            </li>
            <li>
              <span class="teaser-list-label">${racing.name}</span>
              <span class="teaser-list-val">${ask}</span>
            </li>
            <li>
              <span class="teaser-list-label">${CONFIG.lateNight.name}</span>
              <span class="teaser-list-val">${ask}</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/rates" class="btn btn-primary" data-link>Open slot finder</a>
            <a href="${waHref}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">WhatsApp desk</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone 2 (strictly between Rates and Setup) -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="console-bay,racing-rig,vr-pod"></div>
    </div>

    <!-- Scroll Section 2: Setup (Square Button) -->
    <section class="band controller-band" data-controller-section="setup">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-square" aria-hidden="true"></span>
            <span>The setup</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">High-refresh PCs, PS5 and a racing sim.</h2>
          <p class="section-lead" style="margin-top:13px;">
            Three zones in Electronic City. Scroll to pull the controller apart into the layers of the setup.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">PC zone</span>
              <span class="teaser-list-val">High-refresh PCs</span>
            </li>
            <li>
              <span class="teaser-list-label">PS5 zone</span>
              <span class="teaser-list-val">Console play</span>
            </li>
            <li>
              <span class="teaser-list-label">Racing simulator</span>
              <span class="teaser-list-val">Sim racing</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/setup" class="btn btn-primary" data-link>Inspect full setup</a>
            <button type="button" class="btn btn-ghost" data-replay-explode>Replay exploded view</button>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone 3 (strictly between Setup and Events) -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="friday-finals,world-exoplanet,lan-squad"></div>
    </div>

    <!-- Scroll Section 3: Events (Circle Button) -->
    <section class="band controller-band" data-controller-section="events">
      <div class="shell">
        <div class="band-rail hud-frame interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-circle" aria-hidden="true"></span>
            <span>Squad sessions</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Squad sessions and late-night slots.</h2>
          <p class="section-lead" style="margin-top:13px;">
            ${CONFIG.hours.summary} Message us to reserve.
          </p>
          <ul class="teaser-list">
            <li>
              <span class="teaser-list-label">Squad sessions</span>
              <span class="teaser-list-val">Message us to reserve</span>
            </li>
            <li>
              <span class="teaser-list-label">Late-night slots</span>
              <span class="teaser-list-val">Open 24 hours</span>
            </li>
            <li>
              <span class="teaser-list-label">Hours</span>
              <span class="teaser-list-val">Every day</span>
            </li>
          </ul>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="/events" class="btn btn-primary" data-link>Squad sessions</a>
            <a href="${waHref}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Book a squad</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone 4 (strictly between Events and Book) -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="controller-hands,world-megacity,snack-counter"></div>
    </div>

    <!-- Scroll Section 4: Book (Big Cross Button) -->
    <section class="band controller-band" data-controller-section="book">
      <div class="shell">
        <div class="band-rail band-rail--right hud-frame hud-frame--active interactive-surface">
          <div class="section-tag-row">
            <span class="section-glyph glyph-cross" aria-hidden="true"></span>
            <span>Instant WhatsApp desk</span>
          </div>
          <h2 class="section-title--md" style="margin-top:13px;">Skip the walk-in wait. Confirm on WhatsApp.</h2>
          <p class="section-lead" style="margin-top:13px;">
            ${CONFIG.location.address}. ${CONFIG.hours.summary}
          </p>
          <p class="mono accent-text" style="font-size:14px; margin-top:13px;">
            Squad sessions and late-night slots — message us to reserve.
          </p>
          <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:21px;">
            <a href="${waHref}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">Book your slot now</a>
            <a href="${CONFIG.location.directionsUrl}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Open directions</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Testimonials (sample) + Google rating -->
    <section class="band band--solid">
      <div class="shell">
        <div class="reviews-header-row">
          <div>
            <div class="section-tag-row">
              <span class="section-glyph glyph-reticle" aria-hidden="true"></span>
              <span>${CONFIG.reviews.label}</span>
            </div>
            <h2 class="section-title--md" style="margin-top:13px;">What players say after a session.</h2>
          </div>
          <div class="rating-readout" aria-label="Rated ${CONFIG.reviews.rating} out of 5 on Google from ${CONFIG.reviews.count} reviews">
            <span class="rating-score">${CONFIG.reviews.rating}</span>
            <span class="mono muted" style="font-size:13px;">/ 5.0 · ${CONFIG.reviews.count} Google reviews</span>
          </div>
        </div>

        <div class="reviews-grid">
          ${CONFIG.reviews.items
            .map(
              (rev) => `
              <article class="review-cell">
                <p class="review-quote">"${rev.quote}"</p>
                <div class="review-author">
                  <span class="review-name">${rev.name}</span>
                  <span class="review-context">${rev.context}</span>
                </div>
              </article>
            `
            )
            .join('')}
        </div>
      </div>
    </section>
  `;

  const intervalId = window.setInterval(() => {
    const next = getArenaLiveStatus();
    const textEl = document.getElementById('live-status-text');
    const dotEl = document.getElementById('live-status-dot');
    if (textEl) textEl.textContent = next.statusText;
    if (dotEl) dotEl.classList.toggle('is-closed', !next.isOpen);
  }, 60000);

  return () => {
    window.clearInterval(intervalId);
  };
}
