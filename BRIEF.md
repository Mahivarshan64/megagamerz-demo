# BRIEF — MegaGamerz E-City (IONROOK Concept Demo)

You are a senior creative developer at IONROOK, a premium web studio ("We build systems that sell"). Build a DEMO website for an imaginary gaming cafe / esports lounge. IONROOK sends this demo to real gaming cafes with their name swapped in, so it must (1) look like a site from the future, memorable enough that an owner shows it to friends, (2) still sell: every page pushes to booking a slot on WhatsApp, and (3) be re-brandable from ONE config file in 10 minutes.

========================================
0. RULES, FOLDER, MEMORY
========================================
- Project folder: C:\Users\mahiv\Desktop\DEMO SITES\demo-gaming-cafe. Work ONLY here. Never touch other folders in DEMO SITES.
- If you have rules, skills or guideline files for design, front-end, 3D, motion or accessibility, read and follow them. This prompt wins on stack and design.
- Save this prompt as BRIEF.md. Keep PROJECT_STATE.md updated after each phase. git init, author email 220054724+Mahivarshan64@users.noreply.github.com, commit after each phase, do not push.

========================================
1. STACK
========================================
Vite + plain HTML, CSS, JavaScript (ES modules). three.js for the 3D controller, GSAP + ScrollTrigger for scroll, a tiny History-API router for pages (no framework). Install only what you need and tell me the commands. vercel.json with rewrites so every route works.
/src/config.js holds EVERY business detail. /src/pages, /src/fx (controller, floating images, transitions), /src/styles (tokens.css, base.css, pages.css), /public/assets.

========================================
2. THE IMAGINARY BRAND
========================================
Name: MegaGamerz E-City
Tagline: "Open 24 hours. Book your rig before you leave home."
Address: 5th Floor, INFINIUM Building, above Fabindia, Neeladri Road, Electronic City Phase I, Bengaluru, Karnataka 560100. Phone / WhatsApp: +91 82174 88181. Open 24 hours, every day.
Zones: PC, PS5, Racing simulator. No fixed counts, specs or prices are claimed. Google rating: 4.7 (230 reviews), shown exactly as supplied.
Rates: every price reads "Ask on WhatsApp".





Late-night slots and squad sessions: message us to reserve.

Reviews: six short sample quotes, labelled "What gamers say (sample)". No invented reviews are presented as real.
Credit: one small fixed "Concept by IONROOK" tag (bottom-left, 11px, 60% opacity) linking to https://ionrook.com, plus a quiet footer line that photos and testimonials are samples. Every page carries noindex, nofollow.
Copyright: never use real game titles' logos or artwork, console brand logos, or a real controller design. Device types can be named in plain text ("console", "VR"); everything visual must be original.

========================================
3. LOOK AND FEEL: A SITE FROM THE FUTURE
========================================
Feeling: a premium esports arena's HUD, not a neon gamer template. Clean, sharp, confident, playful in the details.
Colours (tokens, applied in Fibonacci proportions of the screen, 55 / 21 / 13 / 8 / 3):
- 55% Graphite #15171C (background, never pure black)
- 21% Carbon #22262E (panels, bands)
- 13% Ice #E8EEF7 (text)
- 8%  Chrome #A9B1BD (lines, secondary text, the controller's metal)
- 3%  Signal orange #FF5B1F (the ONE accent: active buttons, the lit controller button, the booking button)
No purple, no neon glows, no rainbow RGB gradients. Light comes from the accent and from crisp 1px lines.
Type: display "Unbounded" (wide, futuristic), body "Geist", numbers and HUD readouts "Geist Mono" (it's a real HUD here, so mono fits). Self-host from Google Fonts, Latin subset, font-display swap. Never Inter. Sentence case, no emojis.
Type scale: golden ratio from 17px body: 17 → 27.5 → 44.5 → 72 → 116 (clamped on phone). Spacing only from 3, 5, 8, 13, 21, 34, 55, 89, 144 px.
Layout: asymmetric, golden-ratio splits (61.8 / 38.2), thin 1px chrome rules and corner brackets like a game HUD instead of cards.

========================================
4. THE SIGNATURE: A 3D CONTROLLER THAT DRIVES THE SITE
========================================
- An ORIGINAL game controller in three.js, modelled from simple shapes (rounded body, two sticks, a D-pad, four face buttons, two triggers), in Carbon and Chrome materials with soft studio lighting. Low-poly enough to stay fast on phones.
- Home hero: the controller floats and slowly turns. It tilts toward the cursor on laptop and follows the phone's tilt on mobile (ask for motion permission on iOS with a small "enable tilt" button; fall back to a gentle idle sway).
- SCROLL-TRIGGERED BUTTONS: each section is mapped to a controller button. As that section scrolls in, the controller rotates to face you and that button presses down and lights up in Signal orange, with a short click sound if sound is on. Example: Rates = triangle button, Setup = square, Events = circle, Book = the big cross button. The section's heading shows the same button glyph.
- EXPLODED VIEW: on the Setup section, scrolling pulls the controller apart into floating layers (shell, sticks, buttons, a glowing core), each part labelled with a stat ("PC zone", "Open 24 hours", "PS5 zone"), then snaps back together.
- The sticks respond: dragging a stick (mouse or finger) moves it and nudges the whole scene.
- Fallback: on low-end phones (detect by frame time) or prefers-reduced-motion, show a pre-rendered still of the controller per section with a simple cross-fade.

========================================
5. FLOATING IMAGES (lots of them, on phone too)
========================================
- Use as many images as the design needs: 12 to 18. They float in layered depth around the content like holographic cards in a lobby, drifting slowly, with parallax on scroll and tilt on hover / phone tilt.
- Each image sits in a thin chrome frame with a small HUD label (e.g. "PC zone", "PS5 zone", "Racing simulator").
- Content of the images (all ORIGINAL, no real games or brands): the lounge interior with orange accent lighting, rows of gaming PCs, a console bay sofa, a player in a VR headset, the racing rig, a tournament crowd cheering, hands on a controller close-up, the snack counter, abstract sci-fi landscapes (alien planet, futuristic city, space station corridor) that feel like "game worlds".
- If you can generate images, do it; otherwise create placeholders with exact file names and write IMAGE_PROMPTS.md with one Nano Banana prompt per image (photo-real for the lounge shots, cinematic concept-art style for the game worlds, all colour-graded to graphite + orange).
- Phone: fewer floating images per screen (3 to 5), smaller, drifting behind and between sections, never covering text or buttons.
- WebP + fallback, lazy-load, width/height set, alt text. Total page weight under 4 MB on phone (3D model included).

========================================
6. PAGES (multi-page, with a "power cycle" transition)
========================================
Transition between pages: the screen collapses to a thin horizontal line like a monitor turning off, then the new page powers on with a quick scanline sweep. About 600ms. Reduced motion: simple fade.
- /           Home: loading screen ("Press start" pulsing; any tap/click/key enters), hero with the controller, tagline, live status line from config hours ("Open now · 14 PCs free" with a breathing dot; seats-free is a sample number that changes slightly every minute), Book a slot + Call buttons, teasers for the other pages, reviews.
- /rates      Zones and a rates board where every price reads "Ask on WhatsApp". A slot finder: pick zone (PC / PS5 / Racing sim), date, start time, hours, players → "Book a slot on WhatsApp".
- /setup      The exploded-controller section and the full setup, with floating images of each zone.
- /events     Squad sessions and late-night slots. Message us on WhatsApp to reserve.
- /book       Booking form (name, zone, date, time, hours, players) that opens WhatsApp with the pre-filled message to the config number. Map, address, hours, phone.
Phone: sticky bottom bar with Book slot / Call / Directions, big thumbs, always visible, never covering form fields.

========================================
7. MOTION AND SOUND
========================================
- Motion is the product here, but it must feel precise, not chaotic: springs on the controller, clean ease-out on panels, no random bouncing everywhere.
- Buttons on the page press down (scale 0.98, 1px drop) and flash the accent briefly.
- Sound off by default, a small sound toggle in the header; soft UI blips on controller button presses only. Remember the choice in localStorage (try/catch).
- Transform and opacity only. Pause the 3D render loop and floating images when off screen or the tab is hidden. devicePixelRatio capped at 2. Target 60fps on a mid-range Android phone; auto-reduce effects if frame time stays over 14ms.
- prefers-reduced-motion: no 3D motion, no floating drift, no transitions beyond fades.

========================================
8. CONFIG (one file to swap per client)
========================================
config.js: name, tagline, city, area, address, map embed + directions URL, phone, WhatsApp number ("918217488181"), hours (per day), devices with counts and rates, memberships, events (with the next tournament date for the countdown), reviews, rating, colours (accent can change), image file names, which controller button maps to which section. Changing this file alone must re-brand the whole site. Comment at the top: how to swap in a real cafe in 10 minutes.

========================================
9. RESPONSIVE (phone first; owners and players open it on phones)
========================================
Breakpoints: phone < 640, tablet 640–1023, laptop 1024–1439, large >= 1440. Full-height sections use min-height: 100dvh. Phone: controller at the top of the hero (about 50vh), text below, 16px side padding, buttons at least 48px. Laptop: controller across the right 61.8%, headline overlapping its edge.
Test at 390x844, 768x1024, 1440x900. Screenshot every page at each size if you can and fix issues; otherwise give me a checklist.

========================================
10. QUALITY BAR
========================================
Lighthouse mobile: performance 85+ (3D page), accessibility 95+, SEO 95+. Visible keyboard focus, labels above inputs, aria labels, semantic HTML, LocalBusiness JSON-LD from config, title and meta per page, no console errors.

========================================
11. BUILD ORDER
========================================
Phase 1: setup, config, tokens, fonts, router + power-cycle transition, page shells, sticky bar.
Phase 2: the 3D controller: model, lighting, idle, cursor/tilt, scroll-triggered button presses, stick drag, fallbacks. Make it smooth on a phone before moving on.
Phase 3: floating images system (with placeholders) and the exploded view.
Phase 4: Home, Rates (slot finder), Setup, Squad sessions, Book (WhatsApp form, map).
Phase 5: images or IMAGE_PROMPTS.md, sound, SEO, accessibility, performance and responsive QA.
Phase 6: README: run, swap a client in 10 minutes, deploy to Vercel.
After each phase: run it, fix errors, commit, update PROJECT_STATE.md, continue without waiting. If you run low on context: stop cleanly, commit, write exactly where you stopped in PROJECT_STATE.md, tell me.
When done: short bullets of what works, what to check on my phone, and the run command.


========================================
12. QA & POLISH REFINEMENTS APPLIED
========================================
- Controller docking: DOM-measured empty-lane docking beside scrolled section panels (~32% width vs max 56% panel width), alternating sides (Rates right, Setup left, Events right, Book left), verified at 1280, 1440, and 1920.
- Header: solid Graphite background (`rgba(21, 23, 28, 0.97)`) with subtle backdrop blur and 1px Chrome bottom rule plus live IST clock.
- Spacing: tightened inter-section rhythm to 89px on laptop and 55px on phone (~40% tighter vertical flow).
- Floating images: staggered asymmetric depth compositions (1 large + 2 small on desktop, max 2 on phone) inside reserved zones with >= 21px clearance from all text, buttons, and tables, with slow drift, scroll parallax, and mouse tilt.
- Phone hero: removed duplicate Book and Call buttons from hero while sticky mobile dock is active; kept subtle inline Enable tilt link under headline; no raw phone numbers in buttons or headers.
- Controller geometry: sculpted dual-grip body with clean underside arch, concave rubber thumbsticks with procedural grip texture & thin Chrome rings, clearly visible machined inset D-pad, engraved face button glyphs, subtle Signal-orange touchpad light bar, and stronger dual-rim studio lighting.
- Exploded view: auto-triggers on scroll at 40% into view on both Home Setup and `/setup` with 5-axis separation and thin Chrome leader lines ("PC zone", "Open 24 hours", "PS5 zone", "WhatsApp booking", "Racing sim"), plus a Replay button.
