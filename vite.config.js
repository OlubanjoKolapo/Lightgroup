import { defineConfig } from "vite";

// Social apps ignore a relative og:image, so make it absolute at build time.
// On Vercel the production domain is provided automatically; set SITE_URL to override (e.g. a custom domain).
const site = (process.env.SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "")).replace(/\/$/, "");

export default defineConfig({
  // three.js (the hero scene) is one ~585 KB chunk, but it is lazy-loaded after the headline paints.
  build: { chunkSizeWarningLimit: 700 },
  plugins: [
    {
      name: "absolute-og-image",
      transformIndexHtml: (html) => (site ? html.replace('content="/og.jpg"', `content="${site}/og.jpg"`) : html),
    },
  ],
});
