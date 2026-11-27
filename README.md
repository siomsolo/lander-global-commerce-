# Lander — Global Commerce Builder

A multilingual landing-page builder for independent sellers.

## Current MVP
- React + Vite workspace with English, French and Arabic UI (including RTL)
- Local product-image preview
- Cloudflare Pages Function at `/api/generate` for Gemini-powered product copy
- Server-side Gemini key pool with sequential fallback, input validation and bounded image payloads
- Structured output: title, headline, description, benefits, FAQ and SEO metadata

## Run locally
```bash
npm install
npm run dev
```

For local AI testing, run Pages Functions with Wrangler (after installing it) and place secrets in `.dev.vars` (never commit this file):
```ini
GEMINI_API_KEYS=["key-one","key-two"]
GEMINI_MODEL=gemini-2.5-flash-lite
```

## Cloudflare Pages configuration
- Build command: `npm run build`
- Build output directory: `dist`
- Functions directory: `functions`
- Add `GEMINI_API_KEYS` as an encrypted secret in the dedicated Lander Pages project.
- Optional variables: `GEMINI_MODEL`, `GEMINI_KEY_START`.

## Gemini free-tier notes
- Create keys in Google AI Studio: https://aistudio.google.com/app/apikey
- The default model is `gemini-2.5-flash-lite`; check current model eligibility and project quotas in AI Studio before launch.
- Google applies rate limits to projects, not to each key. Multiple keys from one project do **not** multiply free quota. Separate keys are useful for organization/rotation, not quota bypass.
- Free-tier limits are dynamic, may be unavailable for some accounts, and are not a guaranteed production capacity. The API can return 429/403/503.
- This function tries each configured key once and returns a controlled error if all are unavailable. It never silently switches to paid billing.
- Gemini free-tier requests may be subject to Google's data-use terms. Do not send sensitive customer information or secrets in prompts.
- Never put Gemini keys in `VITE_*` variables or frontend code.

## Cost-control decisions
- AI is called only when the user clicks Generate.
- Editing/layout changes should remain local and must not call the model.
- Image payload is capped at 5 MB at the API boundary.
- Output is constrained to short structured copy; no image generation is requested.

## Not connected yet
Supabase persistence/auth/storage, public page publishing, order capture, WhatsApp handoff, subscription payments and usage metering remain future integrations. The current preview is not a published storefront.
