import { CONFIG } from '../config.js';

export function renderEvents(root) {
  const [squad, lateNight] = CONFIG.sessions;
  const waHref = CONFIG.contact.whatsappHref;

  root.innerHTML = `
    <section class="page-hero" data-controller-section="events">
      <div class="shell">
        <div class="page-hero-copy">
          <div class="section-tag-row">
            <span class="section-glyph glyph-circle glyph-active" aria-hidden="true"></span>
            <span>Squad sessions</span>
          </div>
          <h1 class="section-title" style="margin-top:13px;">Squad sessions and late-night slots</h1>
          <p class="section-lead" style="margin-top:13px;">
            ${CONFIG.hours.summary} Message us to reserve.
          </p>
        </div>
      </div>
    </section>

    <!-- Squad sessions + late-night slots -->
    <section class="band band--solid">
      <div class="shell split-golden">
        <div class="hud-frame hud-frame--active interactive-surface" style="display:flex; flex-direction:column; justify-content:space-between; gap:21px;">
          <div>
            <span class="mono accent-text" style="font-size:12px;">${squad.tag}</span>
            <h2 class="section-title--md" style="margin-top:8px;">${squad.title}</h2>
            <p class="muted" style="margin-top:13px; font-size:15px;">${squad.summary}</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="${waHref}" class="btn btn-primary" target="_blank" rel="noopener noreferrer">
              <span class="nav-glyph glyph-cross" aria-hidden="true"></span>
              <span>${squad.cta}</span>
            </a>
          </div>
        </div>

        <aside class="hud-frame interactive-surface" style="display:flex; flex-direction:column; justify-content:space-between; gap:21px;">
          <div>
            <span class="mono muted" style="font-size:12px;">${lateNight.tag}</span>
            <h2 class="section-title--md" style="margin-top:8px;">${lateNight.title}</h2>
            <p class="muted" style="margin-top:13px; font-size:15px;">${lateNight.summary}</p>
          </div>
          <div style="display:flex; flex-wrap:wrap; gap:13px;">
            <a href="${waHref}" class="btn btn-ghost" target="_blank" rel="noopener noreferrer">${lateNight.cta}</a>
          </div>
        </aside>
      </div>
    </section>

    <!-- Reserved Floating Zone -->
    <div class="floating-zone">
      <div class="shell" data-floating-zone="friday-finals,lan-squad,world-circuit"></div>
    </div>
  `;
}
