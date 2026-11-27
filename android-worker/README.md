# Lander — local Android image engine (experimental)

This folder prepares an Android phone as a **local image-generation worker** for Lander. It does not use Gemini, Groq, OpenAI or a paid inference API.

## Selected engine and model

- Engine: [stable-diffusion.cpp](https://github.com/leejet/stable-diffusion.cpp), which includes a local HTTP server and OpenAI-compatible image endpoints.
- Runtime: Termux on Android, CPU-first. No root access is needed.
- Model: [TokForge DreamShaper-7 + LCM, Q4_0](https://huggingface.co/darkmaniac7/TokForge-DreamShaper-LCM-GGUF-q4).
- Model file: `dreamshaper-7-lcm-q4_0.gguf`, approximately 1.63 GB. The model card describes it as a self-contained SD 1.5 GGUF with CLIP, LCM-fused UNet and VAE, specifically quantized for the 6 GB device tier.
- Suggested starting settings: LCM sampler, LCM scheduler, 6 steps, CFG 1.5, 512×512. Lower resolution (384×384) can be used if memory or heat is an issue.

The model is under CreativeML Open RAIL-M. Commercial use is possible subject to the license's use restrictions. Read the license and model card before using outputs commercially. The model may alter small product details, logos and text: for product photography, use image-to-image conservatively and always inspect the result before publishing.

## Install on the phone

1. Install **Termux from F-Droid**, not an old Play Store build: https://f-droid.org/packages/com.termux/
2. Open Termux and run:

   ```sh
   pkg update -y
   pkg install -y git
   termux-setup-storage
   ```

3. Download this repository's script or copy `setup.sh` into Termux, then run:

   ```sh
   bash setup.sh
   ```

   The script downloads the 1.63 GB model, clones stable-diffusion.cpp and compiles its CPU-first `sd-server`. Compilation can take a long time and heat the phone; keep it ventilated, plugged in, and use parallelism 2. Stop if the phone becomes unusually hot.

4. Start the engine:

   ```sh
   bash ~/lander-local-image/start-server.sh
   ```

5. Keep the first Termux session running. Open a second Termux session and check the local API:

```sh
curl http://127.0.0.1:1234/v1/models
```

6. Generate a test image using the included helper:

```sh
cd ~/lander-global-commerce-/android-worker
python generate.py --prompt "premium studio product photograph of a ceramic coffee cup on a warm beige background, realistic commercial lighting, no text, no watermark" --size 384
```

The image is saved to Android Downloads if storage access was granted; otherwise it is saved under `~/lander-local-image/output`.

For an image-to-image test using a real product photo:

```sh
python generate.py --image ~/storage/downloads/product.jpg --prompt "premium studio advertising photo of the exact same product, preserve its shape, packaging, label, logo and colors, place it on a warm beige studio background, realistic commercial lighting, no added text" --strength 0.20 --size 384
```

The image-to-image strength is deliberately low to reduce changes to the product, but the model can still alter labels, logos or small details. Inspect every generated image before using it.

## What is and is not built yet

- [x] Lander no longer needs a cloud text-generation provider for the basic page copy.
- [x] Lander can export a self-contained HTML landing page with embedded product/ad images and a WhatsApp CTA.
- [x] Termux setup script downloads the selected local model and builds the local image server.
- [ ] The setup script has not been run on the user's phone; compilation and model compatibility remain unverified on that exact chipset.
- [ ] A secure remote job bridge from the public Lander site to the phone is not connected yet. Do not expose port 1234 publicly. The next integration needs an authenticated relay/queue and reconnect handling.
- [ ] Android cannot guarantee a process stays alive 24/7. Battery optimization, heat, memory pressure, reboot and network changes can stop it. Termux wake lock helps but is not a guarantee.

## Attribution

If distributing the model or an app bundle, preserve the model's license and attribution requirements in the model card. The model is third-party content and is not owned by Lander.
