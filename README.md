# Light Group: website concept

A bilingual (EN/FR) concept site for Light Group: IoT, LoRa, cloud and software for Africa's oil & gas and industrial operators.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve the build on http://localhost:4173
```

- `?lang=fr` or `?lang=en` forces a language. Otherwise the browser language or the last choice is used.
- Stack: Vite, Three.js (hero field model), GSAP + ScrollTrigger, Lenis, Hanken Grotesk (self-hosted).
- `npm run africa` regenerates the dot grid of Africa from Natural Earth (`scripts/build-africa.mjs`).
- `npm run bg` regenerates the background textures in `public/bg/` (`scripts/build-bg.mjs`).
- Generated files are committed, so a deploy only needs `npm ci` and `npm run build`.
- `DESIGN-REVIEW.md` holds the design critique and the standards checks.

All readings, sites and the control-room demo are simulated and labelled as such on the page.

## Deploying on Vercel

The repo is ready as is: `vercel.json` sets the Vite framework, `npm ci` + `npm run build`, the `dist` output folder, long-lived caching for hashed assets and basic security headers. Node 22 is pinned in `package.json`.

1. Push the project to a GitHub, GitLab or Bitbucket repository.
2. In Vercel, choose **Add New → Project**, import the repository and press **Deploy** (no settings to change).
   Or from a terminal: `npm i -g vercel`, then `vercel` (preview) and `vercel --prod` (production).
3. Custom domain: add it under **Project → Settings → Domains**, then add an environment variable
   `SITE_URL=https://your-domain.com` and redeploy, so link previews use the right address for the share image.
