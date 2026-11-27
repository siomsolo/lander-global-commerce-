# Lander — Global Commerce Builder

A multilingual landing-page builder for independent sellers.

## Current MVP

- React + Vite workspace with English, French and Arabic UI (including RTL)
- Product-image upload and live page preview
- Cloudflare Pages Function at `/api/generate`
- Gemini as the image-capable generation provider
- Optional Groq fallback for text-only product copy
- Structured output: title, headline, description, benefits, FAQ and SEO metadata
- Provider keys are read only from server-side secrets; never expose them in frontend variables

## Run locally

```bash
npm install
npm run dev
```

For local AI testing, run Pages Functions with Wrangler and place secrets in `.dev.vars` (never commit this file):

```ini
GEMINI_API_KEYS=["your-gemini-key"]
GEMINI_MODEL=gemini-2.5-flash-lite
GROQ_API_KEY=your-groq-key
GROQ_MODEL=llama-3.3-70b-versatile
```

At least one provider secret is required. Gemini supports the current image-plus-text request path. Groq is a text-only fallback in this implementation; image requests are never sent to Groq or treated as if the image was analyzed.

## Cloudflare Pages configuration

- Build command: `npm run build`
- Build output directory: `dist`
- Functions directory: `functions`
- Add `GEMINI_API_KEYS` and/or `GROQ_API_KEY` as encrypted secrets in the dedicated Lander Pages project.
- Optional variables: `GEMINI_MODEL`, `GEMINI_KEY_START`, `GROQ_MODEL`.

## Free-tier and quota notes

- Create Gemini keys in Google AI Studio: https://aistudio.google.com/app/apikey
- Create a Groq API key from the Groq Console: https://console.groq.com/keys
- Provider free tiers, model availability, rate limits and acceptable-use terms can change. Verify current limits in each provider dashboard before launch.
- Multiple Gemini keys from one Google project do not multiply that project's quota. Key rotation is for configuration resilience, not quota bypass.
- The function never silently switches to paid billing. If all configured free-tier providers are unavailable, it returns a controlled error.
- Gemini free-tier requests may be subject to Google's data-use terms. Do not send sensitive customer information or secrets in prompts.
- Never put provider keys in `VITE_*` variables or frontend code.

## Cost-control decisions

- AI is called only when the user clicks Generate.
- Editing/layout changes should remain local and must not call the model.
- Image payload is capped at 5 MB at the API boundary.
- Output is constrained to short structured copy; image generation is not requested.
- The fallback provider is text-only and does not claim to inspect product images.

## Not connected yet

Supabase persistence/auth/storage, public page publishing, order capture, WhatsApp handoff, subscription payments, usage metering and production analytics remain future integrations. The current product-page preview is not yet a published storefront.
