# Lander — Global Commerce Builder

A multilingual product landing-page builder for independent sellers.

## Current MVP
- React + Vite responsive workspace
- English, French and Arabic interface (including RTL layout)
- Product image upload and local preview
- Product details, target market and page-language controls
- Sales-page preview with cash-on-delivery messaging
- Starter dashboard sections for pages, templates and orders

## Run locally
```bash
npm install
npm run dev
```

## Build
```bash
npm run build
```

## Next integrations
1. Supabase Auth, database and Storage
2. Cloudflare Pages deployment
3. AI generation API through a Cloudflare Worker (provider adapter and quota fallback)
4. Persisted page slugs, public storefront routes and order capture
5. WhatsApp order handoff and Meta/TikTok Pixel configuration

> The current image preview is browser-local. AI generation, persistence, checkout and publishing are not connected yet.
