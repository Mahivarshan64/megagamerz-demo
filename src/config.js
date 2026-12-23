/**
 * ============================================================================
 *  HOW TO SWAP IN A REAL GAMING CAFE IN 10 MINUTES
 * ============================================================================
 *  1. BRAND & COPY (2 min):
 *     Edit `brand.name`, `brand.shortName`, `brand.heroTitleHtml`, `brand.tagline`
 *     and `brand.heroSummary`. Update `theme.accent` for a signature brand colour.
 *
 *  2. LOCATION & CONTACT (2 min):
 *     Replace `location` (city, area, address, directionsUrl, mapEmbedUrl) and
 *     `contact` (`phone`, `whatsapp` as country code + digits, NO "+" or spaces,
 *     e.g. "918217488181"). Every phone and booking button opens WhatsApp with
 *     the pre-filled message built by `buildBookingMessage()`.
 *
 *  3. HOURS & ZONES (2 min):
 *     Adjust `hours.schedule` (0 = Sun .. 6 = Sat; 0 to 24 = open 24 hours; use
 *     25 for 01:00 next day) and the `devices` list. Do NOT invent seat counts,
 *     prices or specs: prices read `priceLabel` ("Ask on WhatsApp") until the
 *     client supplies real numbers.
 *
 *  4. REVIEWS (1 min):
 *     Set the real Google `reviews.rating` and `reviews.count`. The quotes in
 *     `reviews.items` are labelled "(sample)": replace them with real ones
 *     before removing that label.
 *
 *  5. PHOTOS (1 min):
 *     Drop the client's optimized WebP + fallback images into `/public/assets/`
 *     matching the filenames in `images`, or update the paths below.
 *
 *  Everything across all 5 routes, SEO metadata, JSON-LD schema, WhatsApp
 *  booking links, live open status, and 3D controller callouts reads directly
 *  from this single file.
 * ============================================================================
 */

const MAP_QUERY = 'MegaGamerz E-City, Neeladri Road, Electronic City Phase I, Bengaluru, Karnataka 560100';

export const CONFIG = {
  brand: {
    name: 'MegaGamerz E-City',
    shortName: 'MegaGamerz',
    // Soft break so the 10-letter name stacks cleanly inside the desktop hero column.
    heroTitleHtml: 'Mega<wbr>Gamerz',
    subline: 'E-City',
    tagline: 'Open 24 hours. Book your rig before you leave home.',
    heroSummary: 'High-refresh PCs, PS5 and a racing sim in Electronic City.',
    demoNotice:
      'Concept demo. Photos and testimonials are samples. Prices: ask on WhatsApp.',
    studio: {
      name: 'IONROOK',
      label: 'Concept by IONROOK',
      url: 'https://ionrook.com'
    }
  },

  // Shown wherever a price would normally sit. No prices are invented.
  priceLabel: 'Ask on WhatsApp',

  theme: {
    graphite: '#15171C',
    carbon: '#22262E',
    ice: '#E8EEF7',
    chrome: '#A9B1BD',
    accent: '#FF5B1F'
  },

  location: {
    city: 'Bengaluru',
    area: 'Electronic City',
    state: 'Karnataka',
    postalCode: '560100',
    country: 'IN',
    address:
      '5th Floor, INFINIUM Building, above Fabindia, Neeladri Road, Electronic City Phase I, Bengaluru, Karnataka 560100',
    landmark: 'Above Fabindia, Neeladri Road',
    directionsUrl: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(MAP_QUERY)}`,
    mapEmbedUrl: `https://www.google.com/maps?q=${encodeURIComponent(MAP_QUERY)}&output=embed`
  },

  contact: {
    phone: '+91 82174 88181',
    // Country code + digits, no "+" or spaces.
    whatsapp: '918217488181'
    // `whatsappHref` (wa.me link with the pre-filled message) is attached below.
  },

  hours: {
    timezone: 'Asia/Kolkata',
    summary: 'Open 24 hours, every day.',
    rows: [{ days: 'Every day', time: 'Open 24 hours' }],
    // 0 = Sunday, 6 = Saturday. open 0 / close 24 = open around the clock.
    schedule: {
      0: { open: 0, close: 24 },
      1: { open: 0, close: 24 },
      2: { open: 0, close: 24 },
      3: { open: 0, close: 24 },
      4: { open: 0, close: 24 },
      5: { open: 0, close: 24 },
      6: { open: 0, close: 24 }
    }
  },

  // Zones only: no fixed counts, prices or hardware specs are claimed.
  devices: [
    {
      id: 'pc',
      name: 'Gaming PC',
      shortName: 'PC',
      waLabel: 'PC',
      minUnits: 1,
      maxUnits: 12,
      maxPlayers: 10,
      specs: 'High-refresh PCs',
      summary: 'High-refresh PCs for solo queues and squad sessions.'
    },
    {
      id: 'ps5',
      name: 'PS5',
      shortName: 'PS5',
      waLabel: 'PS5',
      minUnits: 1,
      maxUnits: 12,
      maxPlayers: 10,
      specs: 'PS5 console play',
      summary: 'PS5 sessions for solo play or the whole squad.'
    },
    {
      id: 'racing',
      name: 'Racing simulator',
      shortName: 'Racing sim',
      waLabel: 'Sim',
      minUnits: 1,
      maxUnits: 12,
      maxPlayers: 10,
      specs: 'Racing simulator',
      summary: 'Racing simulator sessions. Message us for current availability.'
    }
  ],

  lateNight: {
    name: 'Late-night slots',
    schedule: 'Open 24 hours · every day',
    note: 'Message us to reserve a late-night slot.',
    cta: 'Reserve a late-night slot'
  },

  sessions: [
    {
      id: 'squad',
      title: 'Squad sessions',
      tag: 'PC · PS5 · Racing sim',
      summary: 'Bring the squad and take a block together. Tell us the date, time and player count.',
      cta: 'Reserve a squad session'
    },
    {
      id: 'late-night',
      title: 'Late-night slots',
      tag: 'Open 24 hours',
      summary: 'Open 24 hours, every day. Message us to reserve a late-night slot.',
      cta: 'Reserve a late-night slot'
    }
  ],

  // Google rating as supplied by the client. Quotes below are labelled samples.
  reviews: {
    label: 'What gamers say (sample)',
    rating: 4.7,
    count: 230,
    items: [
      {
        name: 'Harish',
        context: 'Sample · racing sim fan',
        quote: 'Messaged on WhatsApp before leaving home. Booking took one message.'
      },
      {
        name: 'Karthik',
        context: 'Sample · PC regular',
        quote: 'Late-night sessions are easy to plan. I message, confirm and show up.'
      },
      {
        name: 'Divya',
        context: 'Sample · PS5 squad',
        quote: 'A good place to bring friends for a console night.'
      },
      {
        name: 'Praveen',
        context: 'Sample · competitive player',
        quote: 'Open at any hour, which suits our squad schedule.'
      },
      {
        name: 'Santhosh',
        context: 'Sample · weekend player',
        quote: 'Easy to find and easy to book.'
      },
      {
        name: 'Meenakshi',
        context: 'Sample · first visit',
        quote: 'Came with friends for the first time. We booked our slot on WhatsApp.'
      }
    ]
  },

  // Maps sections & routes to the 3D controller face buttons and HUD glyphs
  controllerMap: {
    home: { button: 'none', glyph: 'reticle', label: 'Lobby' },
    rates: { button: 'triangle', glyph: 'triangle', label: 'Rates' },
    setup: { button: 'square', glyph: 'square', label: 'Setup' },
    events: { button: 'circle', glyph: 'circle', label: 'Squad sessions' },
    book: { button: 'cross', glyph: 'cross', label: 'Book a Slot' }
  },

  // Callouts attached to exploded 3D controller layers on /setup
  explodedCallouts: [
    { part: 'shell', stat: 'PC zone', detail: 'High-refresh PCs' },
    { part: 'touchpad', stat: 'Open 24 hours', detail: 'Every day' },
    { part: 'buttons', stat: 'PS5 zone', detail: 'Console play' },
    { part: 'core', stat: 'WhatsApp booking', detail: 'Reserve before you leave' },
    { part: 'sticks', stat: 'Racing sim', detail: 'Simulator sessions' }
  ],

  // 15 Floating HUD images (mix of lounge shots and original sci-fi game worlds).
  // Captions carry no counts, specs or prices. Photos are sample visuals.
  images: [
    {
      id: 'lounge-interior',
      src: '/assets/lounge-interior.webp',
      fallback: '/assets/lounge-interior.jpg',
      width: 640,
      height: 420,
      label: 'Lounge · Electronic City',
      alt: 'Gaming lounge in dark graphite steel with crisp signal orange linear lighting',
      zones: ['home', 'setup'],
      depth: 0.72,
      mobile: true
    },
    {
      id: 'pc-zone',
      src: '/assets/pc-zone.webp',
      fallback: '/assets/pc-zone.jpg',
      width: 640,
      height: 420,
      label: 'PC zone',
      alt: 'Row of matte graphite gaming PCs with high-refresh monitors and subtle warm orange rim light',
      zones: ['home', 'setup', 'rates'],
      depth: 0.85,
      mobile: true
    },
    {
      id: 'console-bay',
      src: '/assets/console-bay.webp',
      fallback: '/assets/console-bay.jpg',
      width: 640,
      height: 420,
      label: 'PS5 zone',
      alt: 'Private console lounge bay with a dark charcoal sofa and a large display',
      zones: ['home', 'setup', 'rates'],
      depth: 0.56,
      mobile: true
    },
    {
      id: 'vr-pod',
      src: '/assets/vr-pod.webp',
      fallback: '/assets/vr-pod.jpg',
      width: 560,
      height: 680,
      label: 'Sample visual',
      alt: 'Player in a matte graphite headset inside a motion-tracked bay with orange boundary markers',
      zones: ['home', 'setup'],
      depth: 0.9,
      mobile: true
    },
    {
      id: 'racing-rig',
      src: '/assets/racing-rig.webp',
      fallback: '/assets/racing-rig.jpg',
      width: 640,
      height: 420,
      label: 'Racing simulator',
      alt: 'Sim-racing bucket seat rigs with steering wheels and curved telemetry screens',
      zones: ['home', 'setup', 'rates'],
      depth: 0.65,
      mobile: true
    },
    {
      id: 'friday-finals',
      src: '/assets/friday-finals.webp',
      fallback: '/assets/friday-finals.jpg',
      width: 640,
      height: 420,
      label: 'Squad nights',
      alt: 'Esports crowd cheering behind glass partitions during an evening match',
      zones: ['home', 'events'],
      depth: 0.78,
      mobile: true
    },
    {
      id: 'controller-hands',
      src: '/assets/controller-hands.webp',
      fallback: '/assets/controller-hands.jpg',
      width: 600,
      height: 440,
      label: 'Controller play',
      alt: 'Close-up of player hands gripping a custom matte carbon and brushed chrome gamepad with an orange lit button',
      zones: ['home', 'book'],
      depth: 0.62,
      mobile: false
    },
    {
      id: 'snack-counter',
      src: '/assets/snack-counter.webp',
      fallback: '/assets/snack-counter.jpg',
      width: 600,
      height: 440,
      label: 'Sample visual',
      alt: 'Minimalist dark carbon espresso and shake counter inside a gaming lounge with warm amber downlights',
      zones: ['setup', 'book'],
      depth: 0.52,
      mobile: true
    },
    {
      id: 'stream-booth',
      src: '/assets/stream-booth.webp',
      fallback: '/assets/stream-booth.jpg',
      width: 640,
      height: 420,
      label: 'Sample visual',
      alt: 'Sound-isolated glass booth with a broadcast microphone and dual monitors',
      zones: ['setup', 'events'],
      depth: 0.68,
      mobile: false
    },
    {
      id: 'world-orbital',
      src: '/assets/world-orbital.webp',
      fallback: '/assets/world-orbital.jpg',
      width: 640,
      height: 420,
      label: 'World 01 · Orbital dock',
      alt: 'Original sci-fi concept art of a brutalist orbital space station corridor lit by narrow orange beacon strips',
      zones: ['home', 'rates'],
      depth: 0.44,
      mobile: true
    },
    {
      id: 'world-exoplanet',
      src: '/assets/world-exoplanet.webp',
      fallback: '/assets/world-exoplanet.jpg',
      width: 640,
      height: 420,
      label: 'World 02 · Basalt ridge',
      alt: 'Original sci-fi concept art of an alien basalt canyon under twin moons and an orange horizon haze',
      zones: ['home', 'events'],
      depth: 0.48,
      mobile: true
    },
    {
      id: 'world-megacity',
      src: '/assets/world-megacity.webp',
      fallback: '/assets/world-megacity.jpg',
      width: 580,
      height: 660,
      label: 'World 03 · Sector 09',
      alt: 'Original sci-fi concept art of a rain-washed futuristic megacity spire in steel grey and signal orange',
      zones: ['home', 'book'],
      depth: 0.54,
      mobile: true
    },
    {
      id: 'world-circuit',
      src: '/assets/world-circuit.webp',
      fallback: '/assets/world-circuit.jpg',
      width: 640,
      height: 420,
      label: 'World 04 · Apex circuit',
      alt: 'Original futuristic night racing track curving through dark concrete tunnels with orange telemetry gantries',
      zones: ['rates', 'events'],
      depth: 0.6,
      mobile: true
    },
    {
      id: 'lan-squad',
      src: '/assets/lan-squad.webp',
      fallback: '/assets/lan-squad.jpg',
      width: 640,
      height: 420,
      label: 'Squad session',
      alt: 'Five players in headphones calling plays side by side along a sleek dark desk',
      zones: ['events', 'book'],
      depth: 0.74,
      mobile: true
    },
    {
      id: 'hardware-macro',
      src: '/assets/hardware-macro.webp',
      fallback: '/assets/hardware-macro.jpg',
      width: 600,
      height: 440,
      label: 'PC hardware',
      alt: 'Macro architectural photograph of anodized carbon metal fins, glass cooling, and a single orange status LED',
      zones: ['setup', 'rates'],
      depth: 0.58,
      mobile: false
    }
  ],

  seo: {
    '/': {
      title: 'MegaGamerz E-City | Gaming Cafe in Electronic City, Bengaluru',
      description:
        'Open 24 hours. High-refresh PCs, PS5 and a racing sim in Electronic City, Bengaluru. Book your slot on WhatsApp.'
    },
    '/rates': {
      title: 'Rates & Slot Finder | MegaGamerz E-City',
      description:
        'Rates on WhatsApp. Pick PC, PS5 or the racing simulator and send your slot to MegaGamerz E-City in one tap.'
    },
    '/setup': {
      title: 'PC, PS5 & Racing Sim | MegaGamerz E-City',
      description:
        'High-refresh PCs, PS5 and a racing simulator at MegaGamerz E-City, Electronic City, Bengaluru. Open 24 hours.'
    },
    '/events': {
      title: 'Squad Sessions & Late-Night Slots | MegaGamerz E-City',
      description:
        'Squad sessions and late-night slots in Electronic City, Bengaluru. Open 24 hours. Message us on WhatsApp to reserve.'
    },
    '/book': {
      title: 'Book a Slot on WhatsApp | MegaGamerz E-City',
      description:
        'Reserve PC, PS5 or the racing simulator at MegaGamerz E-City, Neeladri Road, Electronic City Phase I, Bengaluru. Open 24 hours, every day.'
    }
  }
};

/**
 * Helper to build a pre-filled WhatsApp deep-link URL from config.
 */
export function buildWhatsAppUrl(message) {
  const digits = String(CONFIG.contact.whatsapp).replace(/[^\d]/g, '');
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

/**
 * The booking message. With no arguments it returns the exact pre-filled text
 * with blanks (`__`). Forms pass real values to fill the blanks.
 */
export function buildBookingMessage({ date = '__', time = '__', players = '__', zone = '__' } = {}) {
  return `Hi ${CONFIG.brand.name}, I'd like to book a slot. Date: ${date} Time: ${time} Players: ${players} PC/PS5/Sim: ${zone}`;
}

// Every phone and booking button opens this WhatsApp link with the blank template.
CONFIG.contact.whatsappHref = buildWhatsAppUrl(buildBookingMessage());

/**
 * Returns live open/closed status derived from the current time in IST.
 * No seat counts are shown: availability is confirmed on WhatsApp.
 */
export function getArenaLiveStatus(now = new Date()) {
  const istString = now.toLocaleString('en-US', { timeZone: CONFIG.hours.timezone });
  const ist = new Date(istString);
  const day = ist.getDay();
  const hour = ist.getHours();

  // Post-midnight extension of yesterday's shift (close > 24)
  const prevDay = (day + 6) % 7;
  const prevSched = CONFIG.hours.schedule[prevDay];
  const todaySched = CONFIG.hours.schedule[day];

  const inAfterMidnight = prevSched.close > 24 && hour < prevSched.close - 24;
  const inTodayShift = hour >= todaySched.open && hour < Math.min(24, todaySched.close);
  const isOpen = inAfterMidnight || inTodayShift;

  return {
    isOpen,
    statusText: isOpen ? 'Open now · 24 hours' : `Opens at ${todaySched.open}:00 · Pre-book open`,
    subText: isOpen
      ? `${CONFIG.hours.summary} · ${CONFIG.location.area}`
      : `${CONFIG.hours.summary}`
  };
}
