import { CONFIG } from '../config.js';
import { prefersReducedMotion } from './transitions.js';

/**
 * Staggered Reserved-Zone Floating Holographic Images System.
 * - Breaks straight rows of three into staggered asymmetric depth compositions
 *   (one large feature frame + two smaller frames at varied depths & vertical offsets).
 * - Drifts gently, responds to scroll parallax by depth, tilts subtly with the
 *   global mouse cursor and local hover, and nudges with controller sticks.
 * - Strictly enforces >= 21px clearance from every text block, button, and table.
 * - Phone (< 640px): strictly at most 2 staggered frames per inter-section zone.
 */
export function createFloatingImages() {
  let cards = [];
  let rafId = 0;
  let isPaused = false;
  let stickNudge = { x: 0, y: 0 };
  let tiltOffset = { x: 0, y: 0 };
  let mouseNorm = { x: 0, y: 0 };
  const reduced = prefersReducedMotion();
  const MIN_CLEARANCE = 21;

  function pickImages(ids, maxCount) {
    const picked = [];
    for (const id of ids) {
      const found = CONFIG.images.find((img) => img.id === id);
      if (found) picked.push(found);
      if (picked.length >= maxCount) break;
    }
    return picked;
  }

  function mountZones() {
    cards = [];
    const zones = document.querySelectorAll('[data-floating-zone]');
    const isPhone = window.innerWidth < 640;

    zones.forEach((zoneEl, zIdx) => {
      const rawIds = (zoneEl.getAttribute('data-floating-zone') || '')
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean);

      const maxCount = isPhone ? 2 : 3;
      const selected = pickImages(rawIds, maxCount);

      zoneEl.innerHTML = '';
      if (!selected.length) return;

      const flipped = zIdx % 2 === 1;
      const grid = document.createElement('div');
      grid.className = `floating-grid floating-grid--count-${selected.length}${flipped ? ' floating-grid--flip' : ''}`;

      // Deliberately distinct depth layers (large feature vs foreground/background small cards)
      const depthPresets = flipped ? [0.5, 0.95, 0.68] : [0.92, 0.52, 0.74];

      selected.forEach((img, idx) => {
        const isLarge = selected.length === 3 ? (flipped ? idx === 1 : idx === 0) : idx === 0;
        const slot = document.createElement('div');
        slot.className = `holo-slot holo-slot--${idx} ${isLarge ? 'holo-slot--lg' : 'holo-slot--sm'}`;

        const card = document.createElement('figure');
        card.className = 'holo-card interactive-surface';
        card.style.margin = '0';

        card.innerHTML = `
          <span class="holo-bracket holo-bracket-tl" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-tr" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-bl" aria-hidden="true"></span>
          <span class="holo-bracket holo-bracket-br" aria-hidden="true"></span>
          <picture>
            <source srcset="${img.src}" type="image/webp" />
            <img
              src="${img.fallback}"
              width="${img.width}"
              height="${img.height}"
              alt="${img.alt}"
              loading="lazy"
              decoding="async"
            />
          </picture>
          <figcaption class="holo-label">${img.label}</figcaption>
        `;

        const item = {
          el: card,
          slot,
          depth: depthPresets[idx] || img.depth || 0.65,
          phase: zIdx * 2.1 + idx * 1.65 + 0.35,
          hoverX: 0,
          hoverY: 0,
          isHovered: false,
          hiddenByClearance: false
        };

        if (!reduced && !isPhone) {
          card.addEventListener('pointermove', (ev) => {
            const rect = card.getBoundingClientRect();
            item.hoverX = ((ev.clientX - rect.left) / rect.width - 0.5) * 11;
            item.hoverY = ((ev.clientY - rect.top) / rect.height - 0.5) * -11;
            item.isHovered = true;
          });
          card.addEventListener('pointerleave', () => {
            item.hoverX = 0;
            item.hoverY = 0;
            item.isHovered = false;
          });
        }

        slot.appendChild(card);
        grid.appendChild(slot);
        cards.push(item);
      });

      zoneEl.appendChild(grid);
    });

    enforceClearance();

    if (!reduced && cards.length && !rafId) {
      rafId = requestAnimationFrame(tick);
    }
  }

  function enforceClearance() {
    if (!cards.length) return;
    const protectedSelector =
      'main h1, main h2, main h3, main p, main .btn, main .live-status-pill, main .hud-table-wrap, main .band-rail, main .reviews-grid, main form';
    const protectedNodes = Array.from(document.querySelectorAll(protectedSelector));
    const protectedRects = protectedNodes
      .map((el) => el.getBoundingClientRect())
      .filter((r) => r.width > 0 && r.height > 0);

    cards.forEach((it) => {
      it.slot.style.visibility = '';
      it.hiddenByClearance = false;
      const r = it.slot.getBoundingClientRect();
      if (r.width === 0 || r.height === 0) return;

      const collides = protectedRects.some((p) => {
        return !(
          r.right + MIN_CLEARANCE <= p.left ||
          r.left - MIN_CLEARANCE >= p.right ||
          r.bottom + MIN_CLEARANCE <= p.top ||
          r.top - MIN_CLEARANCE >= p.bottom
        );
      });

      if (collides) {
        it.slot.style.visibility = 'hidden';
        it.hiddenByClearance = true;
      }
    });
  }

  function tick(ts) {
    if (isPaused || reduced) {
      rafId = 0;
      return;
    }

    const t = ts * 0.001;
    const vh = window.innerHeight || 800;
    const isPhone = window.innerWidth < 640;
    const driftAmp = isPhone ? 3.5 : 6.0;

    for (let i = 0; i < cards.length; i += 1) {
      const it = cards[i];
      if (it.hiddenByClearance) continue;

      const rect = it.slot.getBoundingClientRect();
      if (rect.bottom < -160 || rect.top > vh + 160) continue;

      // Depth-weighted scroll parallax (clamped cleanly within reserved zone padding)
      const progress = (rect.top + rect.height * 0.5 - vh * 0.5) / vh;
      const parallaxY = Math.max(-14, Math.min(14, progress * -18 * it.depth));

      // Gentle ambient drift
      const driftX = Math.sin(t * (0.42 + it.depth * 0.22) + it.phase) * driftAmp;
      const driftY = Math.cos(t * (0.36 + it.depth * 0.18) + it.phase) * driftAmp;

      // Global subtle mouse shift + stick nudge + orientation tilt
      const mouseShiftX = isPhone ? 0 : mouseNorm.x * 7 * it.depth;
      const mouseShiftY = isPhone ? 0 : mouseNorm.y * 5 * it.depth;
      const nudgeX = stickNudge.x * 9 * it.depth + tiltOffset.x * 5 * it.depth;
      const nudgeY = stickNudge.y * 6 * it.depth + tiltOffset.y * 4 * it.depth;

      const rotX = it.isHovered ? it.hoverY : (isPhone ? tiltOffset.y * -2.5 : mouseNorm.y * -3.2 * it.depth);
      const rotY = it.isHovered ? it.hoverX : (isPhone ? tiltOffset.x * 2.5 : mouseNorm.x * 3.8 * it.depth);
      const scale = it.isHovered ? 1.02 : 1;

      const tx = (driftX + mouseShiftX + nudgeX).toFixed(1);
      const ty = (parallaxY + driftY + mouseShiftY + nudgeY).toFixed(1);

      it.el.style.transform = `translate3d(${tx}px, ${ty}px, 0) perspective(840px) rotateX(${rotX.toFixed(1)}deg) rotateY(${rotY.toFixed(1)}deg) scale(${scale})`;
    }

    rafId = requestAnimationFrame(tick);
  }

  window.addEventListener(
    'pointermove',
    (ev) => {
      mouseNorm.x = (ev.clientX / window.innerWidth) * 2 - 1;
      mouseNorm.y = (ev.clientY / window.innerHeight) * 2 - 1;
    },
    { passive: true }
  );

  window.addEventListener('megagamerz:stick-nudge', (ev) => {
    if (ev.detail) {
      stickNudge.x = ev.detail.x || 0;
      stickNudge.y = ev.detail.y || 0;
    }
  });

  window.addEventListener(
    'deviceorientation',
    (ev) => {
      if (ev.gamma == null || ev.beta == null) return;
      tiltOffset.x = Math.max(-1, Math.min(1, ev.gamma / 32));
      tiltOffset.y = Math.max(-1, Math.min(1, (ev.beta - 45) / 32));
    },
    { passive: true }
  );

  let resizeTimer = 0;
  window.addEventListener('resize', () => {
    window.clearTimeout(resizeTimer);
    resizeTimer = window.setTimeout(() => mountZones(), 180);
  });

  document.addEventListener('visibilitychange', () => {
    isPaused = document.hidden;
    if (!isPaused && !reduced && !rafId && cards.length) {
      rafId = requestAnimationFrame(tick);
    }
  });

  return {
    onRouteChange() {
      mountZones();
    },
    enforceClearance
  };
}
