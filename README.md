# Lander — downloadable product landing pages

A lightweight multilingual tool for sellers who already have a store or commerce platform. Lander creates a single product landing page that users download and upload wherever they already sell.

## Current MVP

- React + Vite interface in Arabic, French and English (including RTL)
- One simple responsive landing-page template
- Main product photo plus up to two advertising images
- Product name, optional price, market and WhatsApp number
- WhatsApp CTA (call to action) only; no checkout or order database
- Self-contained HTML export with images embedded in the file
- Local template copy; no text-generation API is called
- Local image generation is prepared as a separate Android worker using Termux + stable-diffusion.cpp

## Run the web app

```bash
npm install
npm run dev
```

## Local Android image worker

See [android-worker/README.md](android-worker/README.md) and [android-worker/setup.sh](android-worker/setup.sh).

Selected first test model: [TokForge DreamShaper-7 + LCM Q4_0](https://huggingface.co/darkmaniac7/TokForge-DreamShaper-LCM-GGUF-q4), approximately 1.63 GB, for stable-diffusion.cpp. It is a third-party model under CreativeML Open RAIL-M; review the restrictions and attribution terms.

## Architecture decisions

- Lander is a downloadable page builder, not a hosted storefront or Shopify competitor.
- No pixel, analytics, checkout, tracking link, order capture or public page hosting is included.
- The basic copy and page layout run locally in the browser.
- Product/ad images can be generated offline on the Android phone and uploaded into Lander.
- The phone worker is local-only by default. A secure authenticated queue/relay is required before the public website can send jobs to the phone. Never expose the raw image server to the internet.
- No paid AI provider is configured or silently called.

## Not yet complete

- Authenticated remote task queue/relay between Lander and the phone
- Phone auto-reconnect / background reliability testing
- Real device generation benchmark and product-fidelity evaluation
- Cloudflare Pages deployment of this simplified version
