#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ROOT="$HOME/lander-local-image"
MODEL_DIR="$ROOT/models"
SRC_DIR="$ROOT/stable-diffusion.cpp"
MODEL="$MODEL_DIR/dreamshaper-7-lcm-q4_0.gguf"
MODEL_URL="https://huggingface.co/darkmaniac7/TokForge-DreamShaper-LCM-GGUF-q4/resolve/main/dreamshaper-7-lcm-q4_0.gguf"
EXPECTED_SHA256="8b080d29432a3185936585971cca09236eea3a018161dd0af11b6f59b5dc4dfb"

echo "Lander local image engine setup"
echo "This prepares a CPU-first local image generator. It does not expose a network server."
mkdir -p "$MODEL_DIR"

pkg update -y
pkg install -y git cmake ninja clang make curl python coreutils

MODEL_BYTES=1625041920
CURRENT_BYTES=0
[ -f "$MODEL" ] && CURRENT_BYTES=$(stat -c%s "$MODEL" 2>/dev/null || wc -c < "$MODEL")
if [ "$CURRENT_BYTES" -lt "$MODEL_BYTES" ]; then
  echo "Downloading/resuming the 1.63 GB Q4 model..."
  curl -L --fail --retry 5 --retry-all-errors --retry-delay 3 --continue-at - "$MODEL_URL" -o "$MODEL"
else
  echo "Model file is already present; checking its integrity."
fi

ACTUAL_BYTES=$(stat -c%s "$MODEL" 2>/dev/null || wc -c < "$MODEL")
if [ "$ACTUAL_BYTES" -ne "$MODEL_BYTES" ]; then
  echo "Model size mismatch: expected $MODEL_BYTES bytes, found $ACTUAL_BYTES."
  echo "Run this script again to resume/retry the download."
  exit 1
fi

echo "Verifying model SHA-256..."
ACTUAL_SHA256=$(sha256sum "$MODEL" | awk '{print $1}')
if [ "$ACTUAL_SHA256" != "$EXPECTED_SHA256" ]; then
  echo "Model checksum mismatch. The file may be incomplete or corrupted."
  echo "Expected: $EXPECTED_SHA256"
  echo "Actual:   $ACTUAL_SHA256"
  exit 1
fi
echo "Model verified."

if [ ! -d "$SRC_DIR/.git" ]; then
  git clone --recursive https://github.com/leejet/stable-diffusion.cpp "$SRC_DIR"
else
  git -C "$SRC_DIR" submodule update --init --recursive
fi

echo "Building sd-cli (CPU backend, no Vulkan/OpenCL)..."
cmake -S "$SRC_DIR" -B "$SRC_DIR/build-lander" -G Ninja \
  -DCMAKE_BUILD_TYPE=Release \
  -DSD_BUILD_EXAMPLES=ON \
  -DSD_WEBP=OFF \
  -DSD_WEBM=OFF \
  -DGGML_OPENMP=OFF

cmake --build "$SRC_DIR/build-lander" --target sd-cli --parallel 2

cat > "$ROOT/generate.py" <<'PYTHON'
#!/usr/bin/env python3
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
PYTHON
chmod +x "$ROOT/generate.py"

echo
echo "Setup completed and the model checksum is verified."
echo "Generate a first test image with:"
echo "  python $ROOT/generate.py --prompt 'premium studio product photograph of a ceramic coffee cup on a warm beige background, realistic commercial lighting, no text' --size 384"
echo "For image-to-image, use --image /path/to/product.jpg --strength 0.20."
