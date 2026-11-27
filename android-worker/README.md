# Lander — local Android image engine (first-image test)

This is the first device-side milestone: download and verify the image model, compile the local engine, then generate one image directly on the Android phone. We deliberately do **not** build the public Cloudflare interface or remote job bridge until this first image works.

## Selected model

- Model: [TokForge DreamShaper-7 + LCM GGUF Q4_0](https://huggingface.co/darkmaniac7/TokForge-DreamShaper-LCM-GGUF-q4)
- Exact file: `dreamshaper-7-lcm-q4_0.gguf`
- Exact size: 1,625,041,920 bytes (~1.63 GB)
- SHA-256: `8b080d29432a3185936585971cca09236eea3a018161dd0af11b6f59b5dc4dfb`
- License: CreativeML Open RAIL-M. Review its restrictions before commercial use.
- Model card's recommended starting settings: LCM sampler, LCM scheduler, 6 steps, CFG 1.5, 512×512; 256/384 presets are also supported.

This is a single-file SD 1.5 GGUF containing CLIP, LCM-fused UNet and VAE. It is specifically quantized for a 6GB-tier device, but actual speed, memory use and thermal behavior on the user's Unisoc device must be measured.

## Install

1. Install Termux from F-Droid: https://f-droid.org/packages/com.termux/
2. In Termux, run:

   ```sh
   pkg update -y
   pkg install -y git
   termux-setup-storage
   git clone https://github.com/siomsolo/lander-global-commerce-.git
   cd lander-global-commerce-/android-worker
   bash setup.sh
   ```

The setup script downloads/resumes the model, checks the exact file size and SHA-256, clones stable-diffusion.cpp, and compiles `sd-cli` with the CPU backend. It does not expose a network server. Keep the phone plugged in, ventilated, and Termux in the foreground for the first build and generation test. Stop if the phone becomes unusually hot.

## First text-to-image test

After setup:

```sh
python ~/lander-local-image/generate.py --prompt "premium studio product photograph of a ceramic coffee cup on a warm beige background, realistic commercial lighting, no text, no watermark" --size 384
```

The PNG is saved to Android Downloads if storage permission was granted, otherwise to `~/lander-local-image/output`.

## Product photo image-to-image test

```sh
python ~/lander-local-image/generate.py --image ~/storage/downloads/product.jpg --prompt "premium studio advertising photograph of the exact same product, preserve its shape, packaging, label, logo and colors, place it on a warm beige studio background, realistic commercial lighting, no added text" --strength 0.20 --size 384
```

Low strength is intended to preserve more of the source product, but the model can still alter logos, labels, packaging or details. The output must be inspected before any commercial use. If fidelity is poor, we should use the model for background/scene generation and composite the original product photo on top instead of claiming accurate image editing.

## After the first image succeeds

Only then:
1. Test one product reference image.
2. Record generation time, peak memory if measurable, phone temperature and battery drain.
3. Build a small local HTTP worker around the tested CLI.
4. Add an authenticated task queue/relay so the Cloudflare Pages UI can submit jobs and receive outputs. The phone should poll the queue over outbound HTTPS; never expose the raw local engine to the public internet.
5. Build the Cloudflare interface: product photo upload, product name, price, WhatsApp number, page language, one or two ad images, preview and downloadable self-contained HTML.

## Important limitations

- The model is downloaded to the phone only when the user runs the Termux script. This repository does not remotely install software on Android.
- The current milestone is local generation, not a 24/7 service.
- Android may stop background tasks due to battery management, memory pressure, heat, reboot or network changes. No 24/7 guarantee.
- One phone processes jobs sequentially; concurrent customer jobs will wait.
- No Cloudflare Pages deployment, remote bridge, account system, tracking pixels, checkout, hosting or paid AI provider is included yet.
