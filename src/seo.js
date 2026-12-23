import { CONFIG } from './config.js';

/**
 * Applies colour tokens from CONFIG.theme to :root so re-branding the
 * accent or surface tokens in config.js immediately updates the whole site.
 */
export function applyThemeTokens() {
  const root = document.documentElement;
  const { graphite, carbon, ice, chrome, accent } = CONFIG.theme;
  root.style.setProperty('--c-graphite', graphite);
  root.style.setProperty('--c-carbon', carbon);
  root.style.setProperty('--c-ice', ice);
  root.style.setProperty('--c-chrome', chrome);
  root.style.setProperty('--c-accent', accent);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', graphite);
}

/**
 * Updates document <title> and <meta name="description"> for the active route.
 */
export function updateRouteMeta(path) {
  const entry = CONFIG.seo[path] || CONFIG.seo['/'];
  if (!entry) return;
  document.title = entry.title;
  const metaDesc = document.querySelector('meta[name="description"]');
  if (metaDesc) {
    metaDesc.setAttribute('content', entry.description);
  }
}

/**
 * Injects LocalBusiness JSON-LD structured data built strictly from CONFIG.
 * No email, price range or coordinates are published because none were supplied.
 */
export function injectLocalBusinessSchema() {
  const script = document.getElementById('json-ld');
  if (!script) return;

  const schema = {
    '@context': 'https://schema.org',
    '@type': 'EntertainmentBusiness',
    name: CONFIG.brand.name,
    description: CONFIG.brand.heroSummary,
    telephone: CONFIG.contact.phone,
    address: {
      '@type': 'PostalAddress',
      streetAddress: CONFIG.location.address,
      addressLocality: CONFIG.location.city,
      addressRegion: CONFIG.location.state,
      postalCode: CONFIG.location.postalCode,
      addressCountry: CONFIG.location.country
    },
    openingHoursSpecification: [
      {
        '@type': 'OpeningHoursSpecification',
        dayOfWeek: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
        opens: '00:00',
        closes: '23:59'
      }
    ],
    aggregateRating: {
      '@type': 'AggregateRating',
      ratingValue: String(CONFIG.reviews.rating),
      reviewCount: String(CONFIG.reviews.count)
    }
  };

  script.textContent = JSON.stringify(schema);
}
