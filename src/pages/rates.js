import { CONFIG, buildWhatsAppUrl, buildBookingMessage } from '../config.js';

/**
 * Normalises a slot request. No prices are calculated: rates are shared on WhatsApp.
 */
export function describeSlot(deviceId, units, players) {
  const dev = CONFIG.devices.find((d) => d.id === deviceId) || CONFIG.devices[0];
  const safeUnits = Math.max(dev.minUnits, Math.min(dev.maxUnits, Number(units) || 1));
  const safePlayers = Math.max(1, Math.min(dev.maxPlayers, Number(players) || 1));
  const durationText = `${safeUnits} ${safeUnits === 1 ? 'hour' : 'hours'}`;
  return { dev, safeUnits, safePlayers, durationText };
}

export function buildTimeOptions(selected) {
  return Array.from({ length: 24 }, (_, h) => {
    const slot = `${String(h).padStart(2, '0')}:00`;
    return `<option value="${slot}" ${slot === selected ? 'selected' : ''}>${slot}</option>`;
  }).join('');
}

function getTodayISO() {
  const d = new Date();
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${y}-${m}-${day}`;
}

export function renderRates(root) {
  const today = getTodayISO();
  const ask = CONFIG.priceLabel;
  const lateNightWa = buildWhatsAppUrl(
    `Hi ${CONFIG.brand.name}, I'd like to reserve a late-night slot. Date: __ Time: __ Players: __ PC/PS5/Sim: __`
  );

  root.innerHTML = `
    <section class="page-hero" data-controller-section="rates">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle glyph-active" aria-hidden="true"></span>
            <span>Rates and slot finder</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Rates &amp; slot finder</h1>
          <p class="section-lead" style="margin-top:13px;">
            Rates at ${CONFIG.brand.name}, ${CONFIG.location.area} are shared on WhatsApp. Pick your slot below and send it to us in one tap.
          </p>
        </div>
      </div>
    </section>

    <!-- HUD Price Board -->
    <section class="band band--solid">
      <div class="shell">
        <div class="section-head">
          <h2 class="section-title--md">Zones &amp; rates</h2>
        </div>

        <div class="hud-table-wrap">
          <table class="hud-table">
            <thead>
              <tr>
                <th scope="col">Zone</th>
                <th scope="col">Rate</th>
                <th scope="col" class="col-hide-sm">Booking</th>
              </tr>
            </thead>
            <tbody>
              ${CONFIG.devices
                .map(
                  (d) => `
                  <tr>
                    <td>
                      <strong style="font-family:var(--font-display); font-weight:500;">${d.name}</strong>
                      <div class="muted" style="font-size:13px; margin-top:3px;">${d.specs}</div>
                    </td>
                    <td class="col-price">${ask}</td>
                    <td class="col-num muted col-hide-sm">Message us to reserve</td>
                  </tr>
                `
                )
                .join('')}
            </tbody>
          </table>
        </div>

        <div class="night-pass-bar">
          <div>
            <span class="mono accent-text" style="font-size:12px;">${CONFIG.lateNight.schedule}</span>
            <h3 style="font-size:var(--t-h3); margin-top:5px;">${CONFIG.lateNight.name}</h3>
            <p class="muted" style="margin-top:5px;">${CONFIG.lateNight.note}</p>
          </div>
          <div style="display:flex; align-items:center; gap:21px; flex-wrap:wrap;">
            <span class="mono" style="font-size:var(--t-h3); color:var(--c-ice);">${ask}</span>
            <a href="${lateNightWa}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">${CONFIG.lateNight.cta}</a>
          </div>
        </div>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="pc-zone,world-circuit,hardware-macro"></div>
    </div>

    <!-- Slot Finder -->
    <section class="band band--carbon" id="slot-finder">
      <div class="shell">
        <div class="section-head">
          <div class="section-tag-row">
            <span class="section-glyph glyph-triangle glyph-active" aria-hidden="true"></span>
            <span>Booking request</span>
          </div>
          <h2 class="section-title--md">Slot finder</h2>
          <p class="section-lead">Pick your zone, date, time, duration, and squad size. We send your request to ${CONFIG.brand.name} on WhatsApp.</p>
        </div>

        <div class="split-golden">
          <form id="slot-finder-form" class="hud-frame hud-form interactive-surface" novalidate>
            <fieldset style="border:0; padding:0; margin:0;">
              <legend class="mono muted" style="font-size:12px; margin-bottom:8px;">Zone</legend>
              <div class="device-radio-group">
                ${CONFIG.devices
                  .map(
                    (d, idx) => `
                    <label class="device-choice">
                      <input type="radio" name="device" value="${d.id}" ${idx === 0 ? 'checked' : ''} />
                      <span>
                        <strong style="font-size:14px;">${d.shortName}</strong>
                        <small class="mono muted" style="font-size:11px;">${ask}</small>
                      </span>
                    </label>
                  `
                  )
                  .join('')}
              </div>
            </fieldset>

            <div class="form-grid-2">
              <div class="field">
                <label for="sf-date">Date</label>
                <input id="sf-date" name="date" type="date" value="${today}" min="${today}" required />
              </div>

              <div class="field">
                <label for="sf-time">Start time</label>
                <select id="sf-time" name="time">
                  ${buildTimeOptions('18:00')}
                </select>
              </div>

              <div class="field">
                <label for="sf-units" id="sf-units-label">Hours</label>
                <input id="sf-units" name="units" type="number" min="1" max="12" value="2" required />
              </div>

              <div class="field">
                <label for="sf-players">Players</label>
                <input id="sf-players" name="players" type="number" min="1" max="10" value="2" required />
              </div>
            </div>
          </form>

          <aside class="hud-frame hud-frame--active quote-panel interactive-surface" aria-live="polite">
            <div>
              <span class="mono muted" style="font-size:12px;">Price</span>
              <div id="sf-total" class="quote-total" style="margin-top:8px; font-size:var(--t-h3);">${ask}</div>

              <ul class="quote-breakdown" style="margin-top:21px;">
                <li><span class="muted">Zone</span><span id="sf-out-device">${CONFIG.devices[0].name}</span></li>
                <li><span class="muted">Schedule</span><span id="sf-out-when">${today} · 18:00</span></li>
                <li><span class="muted">Duration</span><span id="sf-out-dur">2 hours</span></li>
                <li><span class="muted">Squad</span><span id="sf-out-players">2 players</span></li>
              </ul>
            </div>

            <div style="display:grid; gap:13px;">
              <a id="sf-wa-btn" href="#" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
                <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
                <span>Book a slot on WhatsApp</span>
              </a>
              <a id="sf-book-link" href="/book" class="btn btn-ghost" data-link>Add player name &amp; notes</a>
            </div>
          </aside>
        </div>
      </div>
    </section>
  `;

  const form = document.getElementById('slot-finder-form');
  const unitsInput = document.getElementById('sf-units');
  const playersInput = document.getElementById('sf-players');
  const dateInput = document.getElementById('sf-date');
  const timeInput = document.getElementById('sf-time');

  function syncQuote() {
    const checked = form.querySelector('input[name="device"]:checked');
    const deviceId = checked ? checked.value : CONFIG.devices[0].id;
    const dev = CONFIG.devices.find((d) => d.id === deviceId) || CONFIG.devices[0];

    unitsInput.min = String(dev.minUnits);
    unitsInput.max = String(dev.maxUnits);
    playersInput.max = String(dev.maxPlayers);

    const q = describeSlot(deviceId, unitsInput.value, playersInput.value);
    const dateVal = dateInput.value || today;
    const timeVal = timeInput.value || '18:00';

    document.getElementById('sf-out-device').textContent = q.dev.name;
    document.getElementById('sf-out-when').textContent = `${dateVal} · ${timeVal}`;
    document.getElementById('sf-out-dur').textContent = q.durationText;
    document.getElementById('sf-out-players').textContent = `${q.safePlayers} ${q.safePlayers === 1 ? 'player' : 'players'}`;

    const message = `${buildBookingMessage({
      date: dateVal,
      time: timeVal,
      players: q.safePlayers,
      zone: q.dev.waLabel
    })}\nDuration: ${q.durationText}`;

    document.getElementById('sf-wa-btn').href = buildWhatsAppUrl(message);
    document.getElementById('sf-book-link').href =
      `/book?device=${q.dev.id}&date=${encodeURIComponent(dateVal)}&time=${encodeURIComponent(timeVal)}&units=${q.safeUnits}&players=${q.safePlayers}`;
  }

  form.addEventListener('input', syncQuote);
  form.addEventListener('change', syncQuote);
  syncQuote();
}
