# Lander — downloadable product landing pages

Lander is a small tool for merchants who already sell through an ecommerce platform. It prepares a single responsive product landing page that the merchant downloads and uploads to their existing store/platform.

## Product scope

- One clean landing-page template
- Product name, optional price, product image and WhatsApp number
- Up to two optional advertising images
- Arabic, French and English output
- Self-contained HTML export with images embedded
- No checkout, hosted storefront, order database, pixels, tracking or Lander-hosted sales links

## Development sequence

**Milestone 1 — prove local image generation on the Android phone (current priority).**
Do not deploy the public Cloudflare UI or build a remote phone bridge until one image has been generated successfully on the target phone.

See [android-worker/README.md](android-worker/README.md). The setup downloads and verifies the 1.63 GB DreamShaper-7 + LCM Q4_0 GGUF model, then builds `sd-cli` from [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp) for local CPU inference. The model is downloaded to the phone only when the user runs the Termux script; it is not stored in this Git repository.

**Milestone 2 — validate product image-to-image.**
Measure generation time, memory, heat, battery use and whether the original product's identity, packaging and label remain accurate. If the model changes the product too much, generate only a background and composite the original product photo on top.

**Milestone 3 — Cloudflare Pages UI and secure job relay.**
After Milestones 1 and 2 pass, deploy the web interface separately on Cloudflare Pages. It will accept product photo, product name, price, WhatsApp number and language; then request up to two ad images from the phone worker and export the downloadable landing-page HTML. The phone will poll an authenticated task queue over outbound HTTPS. The raw image engine will never be exposed directly to the public internet.

## Local web app development

The React + Vite interface currently in the repository is a development draft, not a deployed Cloudflare production site.

```bash
npm install
npm run dev
```

## Important limitations

- No paid AI provider is configured or called for image generation.
- The local model and engine have not yet been run on the user's phone; successful generation and performance are unverified.
- Android may stop long-running background work due to battery management, memory pressure, heat or reboot. A phone cannot be promised as a guaranteed 24/7 production server.
- One phone processes jobs sequentially. If it is offline, queued requests must wait.
- The model is third-party under CreativeML Open RAIL-M. Read the license restrictions and attribution requirements before commercial use.
- No Cloudflare Pages deployment, public job relay, user accounts or production queue is complete yet.
