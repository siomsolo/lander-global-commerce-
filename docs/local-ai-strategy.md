# Local AI and low-memory execution strategy

## Product requirement

Lander must support optional on-device inference where the visitor's device can handle it. Local inference is a cost-saving capability, not a mandatory dependency. It must never use DigitalNest infrastructure, Cloudflare Workers AI quotas, or DigitalNest secrets.

## Runtime tiers

### Tier 1 — lightweight local text (opt-in)
- Use browser WebGPU when available; consider Transformers.js or WebLLM-compatible quantized models.
- Start capability checks before downloading anything: WebGPU availability, device memory hints where supported, browser support, and available storage.
- Prefer compact 0.5B–1.5B parameter instruct models in 4-bit quantization for constrained devices. A model download is optional, cached locally, and clearly disclosed.
- Use local text for short drafts, title variants, translation, FAQ formatting, and rewriting. For complex multilingual product copy, fall back to the configured cloud provider pool.
- Never assume that 8 GB system RAM means 8 GB GPU memory. Browser, OS, and other apps also consume memory.

### Tier 2 — local image processing
- Prioritize low-compute operations that do not need a generative model: resize, compress, crop, format conversion, and browser-side previews.
- Background removal or enhancement may be offered only with a small compatible model and a capability check. Keep original image unchanged and allow undo.
- Do not claim that local processing is generative image creation.

### Tier 3 — local image generation (strictly optional)
- Diffusion image generation is substantially heavier than small text models. Do not download or run Stable Diffusion/FLUX-class models automatically on mobile devices.
- Offer local image generation only on devices that pass an explicit GPU-memory/performance check, with the model size, download size, estimated wait, and license shown before download.
- For ordinary phones with 8 GB total RAM, treat local diffusion generation as unsupported by default. Use a free/low-cost external image-provider pool only when available and permitted by that provider's commercial terms.
- If no provider is available, preserve the uploaded product image and offer template-based layouts instead of silently incurring paid usage.

## Provider routing and cost controls

1. Separate text and image provider pools. Failure in one pool must not stop the other.
2. Route to local inference first only when the user opts in and the device passes capability checks.
3. Then try configured external free-tier providers in priority order, respecting each provider's quotas and terms.
4. Do not create accounts, rotate identities, or bypass per-project/per-account limits to multiply free quotas.
5. Do not automatically fall back to paid APIs. Paid usage requires an explicit product policy and user consent.
6. Cache successful generations by normalized input and model/version where safe; never share private user assets across accounts.
7. Add request limits, output limits, timeout handling, provider cooldowns, and usage telemetry without storing API keys or sensitive prompts.
8. Editing text, colors, sections, and layout must remain local and must not trigger model calls.

## Device capability policy

- WebGPU is preferred for browser inference; if unavailable, do not load a large model.
- Device-memory browser hints are approximate and not universally supported. Treat them as hints, not guarantees.
- Load only one local model at a time and release it when the user leaves the generation flow where supported.
- Provide a clear "Use cloud fallback" choice when local inference is too slow or unavailable.
- Explain that local inference uses the visitor's own battery, memory, GPU, storage, and data download.

## Current implementation status

This document records the architecture requirement. The current MVP does not yet include local model downloads, WebGPU inference, or local diffusion generation. Those features must be implemented and tested separately before being advertised as available.
