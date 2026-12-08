# Light Group: website concept

A bilingual (EN/FR) concept site for Light Group: IoT, LoRa, cloud and software for Africa's oil & gas and industrial operators.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build on http://localhost:4173
```

- `?lang=fr` or `?lang=en` forces a language. Otherwise the browser language or the last choice is used.
- Stack: Vite, Three.js (hero), GSAP + ScrollTrigger, Lenis, Geist fonts (self-hosted).
- `scripts/build-africa.mjs` regenerates the dot grid of Africa from Natural Earth (`npm run africa`).
- `DESIGN-REVIEW.md` holds the design critique and the standards checks.

All readings, sites and the control-room demo are simulated and labelled as such on the page.
