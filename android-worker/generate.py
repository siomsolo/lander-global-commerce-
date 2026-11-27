#!/usr/bin/env python3
"""Generate one local Lander advertising image with stable-diffusion.cpp."""
import argparse
import subprocess
import time
from pathlib import Path

ROOT = Path.home() / "lander-local-image"
MODEL = ROOT / "models" / "dreamshaper-7-lcm-q4_0.gguf"
CLI = ROOT / "stable-diffusion.cpp" / "build-lander" / "bin" / "sd-cli"

def main():
    parser = argparse.ArgumentParser(description="Generate one local Lander advertising image.")
    parser.add_argument("--prompt", required=True, help="Describe the advertising scene. English prompts are recommended for this model.")
    parser.add_argument("--image", help="Optional product photo for image-to-image.")
    parser.add_argument("--strength", type=float, default=0.20, help="Image-to-image strength. Keep low (0.15-0.25) to try to preserve the product.")
    parser.add_argument("--size", type=int, default=384, choices=[256, 384, 512])
    parser.add_argument("--output", help="Optional output PNG path.")
    args = parser.parse_args()

    if not MODEL.is_file():
        raise SystemExit(f"Model not found: {MODEL}. Run setup.sh first.")
    if not CLI.is_file():
        raise SystemExit(f"sd-cli not found: {CLI}. Run setup.sh first.")
    if args.image and not Path(args.image).expanduser().is_file():
        raise SystemExit(f"Reference image not found: {args.image}")
    if not 0.10 <= args.strength <= 0.40:
        raise SystemExit("Strength must be between 0.10 and 0.40.")

    output_dir = Path.home() / "storage" / "downloads"
    if not output_dir.is_dir():
        output_dir = ROOT / "output"
    output_dir.mkdir(parents=True, exist_ok=True)
    output = Path(args.output).expanduser() if args.output else output_dir / f"lander-ad-{int(time.time())}.png"
    output.parent.mkdir(parents=True, exist_ok=True)

    command = [
        str(CLI), "-M", "img_gen", "-m", str(MODEL),
        "-p", args.prompt,
        "--sampling-method", "lcm", "--scheduler", "lcm",
        "--steps", "6", "--cfg-scale", "1.5",
        "-W", str(args.size), "-H", str(args.size),
        "--seed", "-1", "-o", str(output),
    ]
    if args.image:
        command += ["-i", str(Path(args.image).expanduser()), "--strength", str(args.strength)]

    print("Starting local image generation. This may take several minutes.")
    print("Keep Termux in the foreground for this first test and stop if the phone overheats.")
    try:
        subprocess.run(command, check=True)
    except subprocess.CalledProcessError as exc:
        raise SystemExit(f"Image generation failed with exit code {exc.returncode}. Copy the Termux error output for diagnosis.")
    if not output.is_file() or output.stat().st_size == 0:
        raise SystemExit("The engine finished without a valid output file.")
    print(f"SUCCESS: {output}")

if __name__ == "__main__":
    main()
