# Diwali Card Maker

A free, mobile-first web app for making personalised Diwali greeting cards and sharing them on WhatsApp.

**Live:** https://diwali-card-maker.netlify.app

## Features

- **Made for phones**: drag items with your finger, tap to resize or delete, and get undo plus auto-save.
- **8 festive designs**, including a Hindi one. Switching designs keeps your own words and photos.
- **AI wishes** (via OpenRouter) in English, Hindi or Hinglish, with a choice of tone and length.
- **Fonts for English and Hindi** (Devanagari), plus colours, size, bold and a text shadow.
- **Stickers** and **your own photos**, on the card or as the whole background. Photos never leave the device.
- **Share** opens the phone's share sheet with the finished image (WhatsApp, Instagram…). **Save/Download** gives a 1080×1440 JPG.
- **SEO**: per-page titles, descriptions and canonical URLs, Open Graph and Twitter cards, JSON-LD (WebApplication + FAQ), sitemap, robots.txt and a web app manifest.

## Tech

React 18 + Vite, React Router. The card is laid out in fixed "card units" (360×480). The on-screen preview and the
exported image share the same text-wrapping code (`src/lib/cardRenderer.js`), so they match. The image is drawn
with the Canvas API (no html2canvas).

AI text comes from a Netlify Function (`netlify/functions/generate.mjs` → `server/generateGreeting.mjs`), which
calls OpenRouter. The API key stays on the server.

## Run locally

```bash
npm install
cp .env.example .env      # add your OPENROUTER_API_KEY to use the AI button
npm run dev               # http://localhost:5173 (the dev server also serves /api/generate)
```

`npm run lint` and `npm run build` should both pass.

## Deploy (Netlify)

`netlify.toml` configures the build, the SPA fallback and the `/api/generate` function route.
In Netlify → Site configuration → Environment variables, set:

| Variable | Required | Notes |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | yes, for AI | Create at https://openrouter.ai/settings/keys. Set a credit limit on the key. |
| `OPENROUTER_MODEL` | no | Any OpenRouter model id. Default: `google/gemini-3.1-flash-lite`. |

Without a key, the rest of the app works normally and the AI button shows a friendly "not set up" message.
