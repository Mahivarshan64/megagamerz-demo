import '@fontsource/unbounded/latin-400.css';
import '@fontsource/unbounded/latin-500.css';
import '@fontsource/unbounded/latin-600.css';
import '@fontsource/geist/latin-400.css';
import '@fontsource/geist/latin-500.css';
import '@fontsource/geist/latin-600.css';
import '@fontsource/geist-mono/latin-400.css';
import '@fontsource/geist-mono/latin-500.css';
import '@fontsource/geist-mono/latin-600.css';

import './styles/tokens.css';
import './styles/base.css';
import './styles/pages.css';

import { CONFIG } from './config.js';
import { applyThemeTokens, injectLocalBusinessSchema } from './seo.js';
import { createRouter } from './router.js';
import { initSound } from './fx/sound.js';
import { createControllerEngine } from './fx/controller.js';
import { createFloatingImages } from './fx/floating-images.js';

import { renderHome } from './pages/home.js';
import { renderRates } from './pages/rates.js';
import { renderSetup } from './pages/setup.js';
import { renderEvents } from './pages/events.js';
import { renderBook } from './pages/book.js';

function hydrateShellFromConfig() {
  document.querySelectorAll('[data-brand-short]').forEach((el) => {
    el.textContent = CONFIG.brand.shortName;
  });
  document.querySelectorAll('[data-brand-sub]').forEach((el) => {
    el.textContent = CONFIG.brand.subline;
  });

  const bootBrand = document.querySelector('[data-boot-brand]');
  const bootLoc = document.querySelector('[data-boot-loc]');
  if (bootBrand) bootBrand.textContent = `${CONFIG.brand.shortName} Arena HUD`;
  if (bootLoc) bootLoc.textContent = `${CONFIG.location.area} · ${CONFIG.location.city}`;

  const dockBook = document.getElementById('dock-book');
  const dockDir = document.getElementById('dock-directions');
  if (dockBook) {
    dockBook.href = CONFIG.contact.whatsappHref;
    dockBook.setAttribute('aria-label', `Book a slot with ${CONFIG.brand.name} on WhatsApp`);
  }
  if (dockDir) dockDir.href = CONFIG.location.directionsUrl;

  const footer = document.getElementById('site-footer');
  if (footer) {
    footer.innerHTML = `
      <div class="shell">
        <div class="footer-grid">
          <div>
            <div class="footer-brand">${CONFIG.brand.name}</div>
            <p class="muted" style="font-size:15px;">${CONFIG.brand.tagline}</p>
            <p class="mono muted" style="font-size:13px; margin-top:13px;">${CONFIG.location.address}</p>
            <p class="mono muted" style="font-size:13px; margin-top:8px;">WhatsApp ${CONFIG.contact.phone}</p>
          </div>
          <div>
            <div class="footer-col-title">Arena navigation</div>
            <ul class="footer-links">
              <li><a href="/" data-link>Lobby</a></li>
              <li><a href="/rates" data-link>Rates and slot finder</a></li>
              <li><a href="/setup" data-link>Arena setup</a></li>
              <li><a href="/events" data-link>Squad sessions</a></li>
              <li><a href="/book" data-link>Book a slot</a></li>
            </ul>
          </div>
          <div>
            <div class="footer-col-title">Direct desk</div>
            <ul class="footer-links">
              <li><a href="${CONFIG.contact.whatsappHref}" target="_blank" rel="noopener noreferrer" aria-label="Message ${CONFIG.brand.name} on WhatsApp">WhatsApp front desk</a></li>
              <li><a href="${CONFIG.location.directionsUrl}" target="_blank" rel="noopener noreferrer">Get directions (${CONFIG.location.area})</a></li>
              <li><a href="/book" data-link>WhatsApp instant booking</a></li>
            </ul>
          </div>
        </div>
        <div class="footer-bottom">
          <span>${CONFIG.brand.demoNotice}</span>
        </div>
      </div>
    `;
  }
}

/**
 * Live IST clock in the top HUD header (Geist Mono).
 */
function initHudClock() {
  const clockEl = document.getElementById('hud-clock');
  if (!clockEl) return;

  const fmt = new Intl.DateTimeFormat('en-GB', {
    timeZone: CONFIG.hours.timezone,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hour12: false
  });

  const update = () => {
    clockEl.textContent = `${fmt.format(new Date())} IST`;
  };

  update();
  window.setInterval(update, 1000);
}

/**
 * Quiet signature HUD entrance effects:
 * - One-shot horizontal scanline sweep when a section enters the viewport
 * - Corner brackets snapping smoothly into lock on `.hud-frame` panels
 */
let hudObserver = null;
function initHudSectionEffects() {
  if (hudObserver) {
    hudObserver.disconnect();
    hudObserver = null;
  }

  const targets = document.querySelectorAll('main .band, main .hud-frame');
  if (!targets.length) return;

  if (typeof window.IntersectionObserver === 'undefined') {
    targets.forEach((el) => {
      if (el.classList.contains('band')) el.classList.add('is-scanned');
      if (el.classList.contains('hud-frame')) el.classList.add('is-locked');
    });
    return;
  }

  hudObserver = new IntersectionObserver(
    (entries) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) return;
        const el = entry.target;
        if (el.classList.contains('band')) {
          el.classList.add('is-scanned');
        }
        if (el.classList.contains('hud-frame')) {
          el.classList.add('is-locked');
        }
        hudObserver.unobserve(el);
      });
    },
    { threshold: 0.14 }
  );

  targets.forEach((el) => hudObserver.observe(el));
}

function initMobileMenu() {
  const toggle = document.getElementById('menu-toggle');
  const drawer = document.getElementById('mobile-nav-drawer');
  if (!toggle || !drawer) return;

  toggle.addEventListener('click', () => {
    const nextOpen = drawer.hidden;
    drawer.hidden = !nextOpen;
    toggle.setAttribute('aria-expanded', String(nextOpen));
  });
}

function initButtonFlashFeedback() {
  document.addEventListener('pointerdown', (e) => {
    const btn = e.target.closest('.btn, .dock-btn');
    if (!btn) return;
    btn.classList.add('is-flashing');
    window.setTimeout(() => btn.classList.remove('is-flashing'), 140);
  });
}

function initBootScreen() {
  const boot = document.getElementById('boot-screen');
  if (!boot) return;

  const isHome = window.location.pathname === '/' || window.location.pathname === '';
  let seen = false;
  try {
    seen = window.sessionStorage.getItem('megagamerz_boot_seen') === '1';
  } catch {
    seen = false;
  }

  if (!isHome || seen) {
    boot.hidden = true;
    return;
  }

  boot.hidden = false;

  const dismiss = () => {
    if (boot.classList.contains('is-exiting')) return;
    boot.classList.add('is-exiting');
    try {
      window.sessionStorage.setItem('megagamerz_boot_seen', '1');
    } catch {
      // ignore
    }
    window.removeEventListener('keydown', dismiss);
    window.setTimeout(() => {
      boot.hidden = true;
    }, 340);
  };

  boot.addEventListener('click', dismiss, { once: true });
  window.addEventListener('keydown', dismiss, { once: true });
}

function boot() {
  applyThemeTokens();
  injectLocalBusinessSchema();
  hydrateShellFromConfig();
  initHudClock();
  initSound(document.getElementById('sound-toggle'));
  initMobileMenu();
  initButtonFlashFeedback();
  initBootScreen();

  const mountEl = document.getElementById('main-content');
  const controller = createControllerEngine();
  const floatingImages = createFloatingImages();

  createRouter({
    mountEl,
    routes: {
      '/': renderHome,
      '/rates': renderRates,
      '/setup': renderSetup,
      '/events': renderEvents,
      '/book': renderBook
    },
    onRouteChange(path) {
      controller.onRouteChange(path);
      floatingImages.onRouteChange(path);
      initHudSectionEffects();
      window.dispatchEvent(new CustomEvent('megagamerz:route', { detail: { path } }));
    }
  });
}

boot();
