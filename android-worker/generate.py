#!/usr/bin/env python3
"""Generate one local Lander ad image through stable-diffusion.cpp sd-server."""
import argparse
import base64
import json
import os
import time
import urllib.request
from pathlib import Path

BASE = "http://127.0.0.1:1234"

def post_json(path, payload):
    body = json.dumps(payload).encode("utf-8")
    request = urllib.request.Request(
        BASE + path,
        data=body,
        headers={"Content-Type": "application/json"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(request, timeout=900) as response:
            return json.loads(response.read().decode("utf-8"))
    except Exception as exc:
        raise SystemExit(f"Local generation request failed: {exc}") from exc

def main():
    parser = argparse.ArgumentParser(description="Generate a local product-ad image.")
    parser.add_argument("--prompt", required=True, help="Image prompt; English usually works best.")
    parser.add_argument("--image", help="Optional product reference image for image-to-image.")
    parser.add_argument("--strength", type=float, default=0.22, help="Image-to-image denoising strength (0.15-0.35 recommended to preserve product).")
    parser.add_argument("--size", type=int, default=384, choices=[256, 384, 512])
    parser.add_argument("--output", help="Optional output file path.")
    args = parser.parse_args()

    if args.image:
        image_path = Path(args.image).expanduser()
        if not image_path.is_file():
            raise SystemExit(f"Reference image not found: {image_path}")
        raw = image_path.read_bytes()
        if len(raw) > 5 * 1024 * 1024:
            raise SystemExit("Reference image must be 5 MB or smaller.")
        import mimetypes
        mime = mimetypes.guess_type(str(image_path))[0] or "image/jpeg"
        payload = {
            "prompt": args.prompt,
            "init_images": [f"data:{mime};base64," + base64.b64encode(raw).decode("ascii")],
            "width": args.size,
            "height": args.size,
            "denoising_strength": max(0.15, min(0.35, args.strength)),
            "batch_size": 1,
        }
        result = post_json("/sdapi/v1/img2img", payload)
        images = result.get("images", [])
    else:
        payload = {
            "prompt": args.prompt,
            "width": args.size,
            "height": args.size,
            "batch_size": 1,
        }
        result = post_json("/sdapi/v1/txt2img", payload)
        images = result.get("images", [])

    if not images:
        raise SystemExit("The local server returned no image. Check the Termux server log.")
    output_dir = Path.home() / "storage" / "downloads"
    if not output_dir.is_dir():
        output_dir = Path.home() / "lander-local-image" / "output"
    output_dir.mkdir(parents=True, exist_ok=True)
    output = Path(args.output).expanduser() if args.output else output_dir / f"lander-ad-{int(time.time())}.png"
    output.parent.mkdir(parents=True, exist_ok=True)
    encoded = images[0].split(",", 1)[-1]
    output.write_bytes(base64.b64decode(encoded))
    print(f"Saved image: {output}")

if __name__ == "__main__":
    main()
