# MegaGamerz E-City (IONROOK Concept Demo)

A futuristic esports-arena HUD demo built with **Vite + plain HTML, CSS, ES Modules, Three.js, and GSAP + ScrollTrigger** (no framework). Designed by **IONROOK** to sell gaming cafes and esports lounges by pushing every page toward instant **WhatsApp slot booking**, while being 100% re-brandable from one config file in 10 minutes.

---

## 1. Run Locally

### Dependencies installed
```bash
npm install three gsap @fontsource/unbounded @fontsource/geist @fontsource/geist-mono
npm install -D vite
```

### Start dev server (accessible on your phone over Wi-Fi)
```bash
npm install
npm run dev
```
Vite binds `--host` automatically (`vite.config.js`), so open the **Network** URL shown in the terminal on your phone to test 3D tilt, touch stick-dragging, and the sticky mobile dock.

### Production build & local preview
```bash
npm run build
npm run preview
```

---

## 2. Swap In a Real Gaming Cafe in 10 Minutes

Every piece of business data, SEO metadata, JSON-LD schema, WhatsApp message, live open/closed schedule, and 3D exploded-view callout comes from **`src/config.js`**.

1. **Brand & Accent (2 min)**: Open `src/config.js` and edit `brand.name`, `brand.shortName`, `brand.tagline`, and `theme.accent` (the CSS tokens and 3D controller LED/emissive color update automatically on load).
2. **Location & WhatsApp (2 min)**: Update `location` (`city`, `area`, `address`, `landmark`, `directionsUrl`, `mapEmbedUrl`) and `contact` (`phone`, `phoneHref`, `whatsapp` as country code + digits with no `+` or spaces, e.g. `"918217488181"`).
3. **Hours & Zones (3 min)**: Update `hours.schedule` (`0` = Sun to `6` = Sat; `0` to `24` = open 24 hours; use `25` for `01:00` next morning), `devices`, `lateNight`, and `sessions`. Prices read `priceLabel` ("Ask on WhatsApp") until the client supplies real numbers. Update `explodedCallouts` to match.
4. **Reviews (2 min)**: Set the real Google `reviews.rating` and `reviews.count`. The six quotes in `reviews.items` are labelled "(sample)"; replace them with real quotes before removing that label.
5. **Photos (1 min)**: Replace the `.webp` and `.jpg` files in `public/assets/` using the same filenames listed in `CONFIG.images` (keep each `.webp` under ~50 KB). See `IMAGE_PROMPTS.md` for all 15 original Nano Banana prompts if generating fresh arena visuals.
6. **Concept tag & noindex**: `index.html` carries `<meta name="robots" content="noindex, nofollow">` and the fixed "Concept by IONROOK" tag (`.concept-tag` in `src/styles/base.css`). Remove both when the site goes live for the client.

---

## 3. Deploy to Vercel

`vercel.json` is already configured with SPA rewrites so `/`, `/rates`, `/setup`, `/events`, and `/book` resolve cleanly on hard refresh, plus immutable cache headers for `/assets/*`.

### Option A: Vercel CLI
```bash
npx vercel
# For production:
npx vercel --prod
```

### Option B: GitHub + Vercel Dashboard
1. Push this repository to GitHub (private or client repo).
2. Import the repository in Vercel.
3. Framework preset: **Vite** (`npm run build`, output directory: `dist`).
4. Click **Deploy**.

---

## 4. Responsive & Phone QA Checklist

Verify these on your phone (`390x844`), tablet (`768x1024`), and laptop (`1440x900`):

- [ ] **Boot Screen (`/`)**: "Press start" pulses cleanly; any tap, click, or key enters immediately.
- [ ] **3D Controller**: Sits at the top ~50vh on phone and right 61.8% on laptop; tilts toward cursor on laptop and phone gyroscope on mobile (on iOS Safari, tap **Enable tilt** in the bottom-right corner).
- [ ] **Interactive Sticks**: Drag either analog stick with mouse or finger and verify it tilts and gently nudges the scene and floating images.
- [ ] **Scroll-Triggered Face Buttons**: Scroll down `/` and confirm the controller rotates toward you and presses + lights up **Triangle** (Rates), **Square** (Setup), **Circle** (Events), and **Cross** (Book), matching each section heading's glyph.
- [ ] **Sound Toggle**: Click **SFX off** in the header to toggle **SFX on**; verify soft tactile clicks fire on controller button presses and persist across reload.
- [ ] **Exploded View (`/setup`)**: Scroll through the hardware stage and verify shell, touchpad, buttons, glowing orange core, and sticks separate with live labels ("PC zone", "Open 24 hours", "PS5 zone", "WhatsApp booking", "Racing sim") and snap back together.
- [ ] **Slot Finder (`/rates`)**: Pick PC + 2 hours + 2 players and verify the price reads **Ask on WhatsApp** and **Book a slot on WhatsApp** opens a `wa.me` message with the date, time, players and zone filled in.
- [ ] **Squad sessions (`/events`)**: Confirm the Squad sessions and Late-night slots cards open the pre-filled WhatsApp message.
- [ ] **Booking Form (`/book`)**: Confirm labels sit above every input, the WhatsApp submit formats cleanly, and the sticky phone bottom bar (**Book slot / Rates / Directions**) never covers form fields or the footer.
- [ ] **Reduced Motion**: Enable "Reduce motion" in OS accessibility settings and confirm the 3D controller switches to the pre-rendered architectural SVG still with simple cross-fades and zero floating drift.
