import { CONFIG, buildWhatsAppUrl, buildBookingMessage } from '../config.js';
import { describeSlot, buildTimeOptions } from './rates.js';

function getTodayISO() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function renderBook(root, { searchParams }) {
  const today = getTodayISO();
  const initialDevice = searchParams?.get('device') || CONFIG.devices[0].id;
  const initialDate = searchParams?.get('date') || today;
  const initialTime = searchParams?.get('time') || '18:00';
  const initialUnits = searchParams?.get('units') || '2';
  const initialPlayers = searchParams?.get('players') || '2';

  root.innerHTML = `
    <section class="page-hero" data-controller-section="book">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-cross glyph-active" aria-hidden="true"></span>
            <span>Book a slot</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Book your slot</h1>
          <p class="section-lead" style="margin-top:13px;">
            Fill in your session details below. One tap opens WhatsApp with your booking ready to send to ${CONFIG.brand.name}.
          </p>
          <p class="mono accent-text" style="font-size:14px; margin-top:13px;">
            Squad sessions and late-night slots — message us to reserve.
          </p>
        </div>
      </div>
    </section>

    <section class="band band--solid">
      <div class="shell split-golden">
        <!-- Main Booking Form -->
        <form id="booking-form" class="hud-frame hud-frame--active hud-form interactive-surface">
          <div class="field">
            <label for="bk-name">Your name</label>
            <input id="bk-name" name="name" type="text" placeholder="e.g. Karthik" autocomplete="name" required />
          </div>

          <div class="form-grid-2">
            <div class="field">
              <label for="bk-device">Zone / device</label>
              <select id="bk-device" name="device">
                ${CONFIG.devices
                  .map(
                    (d) =>
                      `<option value="${d.id}" ${d.id === initialDevice ? 'selected' : ''}>${d.name}</option>`
                  )
                  .join('')}
              </select>
            </div>

            <div class="field">
              <label for="bk-date">Date</label>
              <input id="bk-date" name="date" type="date" value="${initialDate}" min="${today}" required />
            </div>

            <div class="field">
              <label for="bk-time">Start time</label>
              <select id="bk-time" name="time">
                ${buildTimeOptions(initialTime)}
              </select>
            </div>

            <div class="field">
              <label for="bk-units" id="bk-units-label">Hours</label>
              <input id="bk-units" name="units" type="number" min="1" max="12" value="${initialUnits}" required />
            </div>

            <div class="field">
              <label for="bk-players">Players</label>
              <input id="bk-players" name="players" type="number" min="1" max="10" value="${initialPlayers}" required />
            </div>

            <div class="field" style="justify-content:flex-end;">
              <span class="mono muted" style="font-size:12px;">Price</span>
              <div class="mono accent-text" style="font-size:var(--t-h3); line-height:1.2;">${CONFIG.priceLabel}</div>
            </div>
          </div>

          <div style="display:flex; flex-wrap:wrap; gap:13px; padding-top:8px;">
            <button type="submit" class="btn btn-primary">
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>Open booking in WhatsApp</span>
            </button>
            <a href="${CONFIG.contact.whatsappHref}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">WhatsApp the desk</a>
          </div>

          <div id="bk-fallback" class="alert-feedback" hidden></div>
        </form>

        <!-- Desk info -->
        <div id="desk-info" style="display:grid; gap:21px; align-content:start;">
          <div class="hud-frame interactive-surface">
            <dl class="info-dl">
              <div>
                <dt>Address</dt>
                <dd>${CONFIG.location.address}</dd>
                <dd class="muted" style="font-size:14px; margin-top:3px;">${CONFIG.location.landmark}</dd>
              </div>
              <div>
                <dt>Opening hours</dt>
                ${CONFIG.hours.rows
                  .map((r) => `<dd class="mono" style="font-size:14px;">${r.days}: ${r.time}</dd>`)
                  .join('')}
              </div>
              <div>
                <dt>Phone / WhatsApp</dt>
                <dd class="mono" style="font-size:15px;">${CONFIG.contact.phone}</dd>
              </div>
            </dl>
            <div style="display:flex; flex-wrap:wrap; gap:13px; margin-top:21px;">
              <a href="${CONFIG.location.directionsUrl}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">Open in Google Maps</a>
            </div>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="controller-hands,snack-counter,world-megacity"></div>
    </div>

    <!-- Map Section -->
    <section class="band band--carbon">
      <div class="shell">
        <div class="section-head">
          <span class="mono muted" style="font-size:12px;">${CONFIG.location.area}, ${CONFIG.location.city}</span>
          <h2 class="section-title--md">Find us</h2>
        </div>
        <iframe
          class="map-frame"
          title="${CONFIG.brand.name} location map in ${CONFIG.location.area}, ${CONFIG.location.city}"
          src="${CONFIG.location.mapEmbedUrl}"
          loading="lazy"
          referrerpolicy="no-referrer-when-downgrade"
        ></iframe>
      </div>
    </section>
  `;

  const bookForm = document.getElementById('booking-form');
  const devSelect = document.getElementById('bk-device');
  const unitsInput = document.getElementById('bk-units');
  const playersInput = document.getElementById('bk-players');
  const bkFallback = document.getElementById('bk-fallback');

  function syncSlot() {
    const dev = CONFIG.devices.find((d) => d.id === devSelect.value) || CONFIG.devices[0];
    unitsInput.min = String(dev.minUnits);
    unitsInput.max = String(dev.maxUnits);
    playersInput.max = String(dev.maxPlayers);
    return describeSlot(dev.id, unitsInput.value, playersInput.value);
  }

  bookForm.addEventListener('input', syncSlot);
  bookForm.addEventListener('change', syncSlot);
  syncSlot();

  bookForm.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = (document.getElementById('bk-name').value || '').trim();
    if (!name) {
      document.getElementById('bk-name').focus();
      return;
    }

    const q = syncSlot();
    const dateVal = document.getElementById('bk-date').value || today;
    const timeVal = document.getElementById('bk-time').value || '18:00';

    const message = `${buildBookingMessage({
      date: dateVal,
      time: timeVal,
      players: q.safePlayers,
      zone: q.dev.waLabel
    })}\nName: ${name}\nDuration: ${q.durationText}`;

    const waUrl = buildWhatsAppUrl(message);
    window.open(waUrl, '_blank', 'noopener,noreferrer');

    bkFallback.hidden = false;
    bkFallback.innerHTML = `WhatsApp booking prepared for ${name}. <a href="${waUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline; color:var(--c-accent);">Tap here if WhatsApp did not open</a>.`;
  });
}
