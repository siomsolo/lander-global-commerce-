#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail

ROOT="$HOME/lander-local-image"
MODEL_DIR="$ROOT/models"
SRC_DIR="$ROOT/stable-diffusion.cpp"
MODEL="$MODEL_DIR/dreamshaper-7-lcm-q4_0.gguf"
MODEL_URL="https://huggingface.co/darkmaniac7/TokForge-DreamShaper-LCM-GGUF-q4/resolve/main/dreamshaper-7-lcm-q4_0.gguf"

echo "Lander local image engine setup"
echo "This builds a CPU-first local image server. Keep the phone cool and connected to power."
mkdir -p "$MODEL_DIR"

pkg update -y
pkg install -y git cmake ninja clang make curl python

MODEL_BYTES=1630000000
CURRENT_BYTES=0
[ -f "$MODEL" ] && CURRENT_BYTES=$(stat -c%s "$MODEL" 2>/dev/null || wc -c < "$MODEL")
if [ "$CURRENT_BYTES" -lt "$MODEL_BYTES" ]; then
  echo "Downloading/resuming the 1.63 GB Q4 model..."
  curl -L --fail --retry 5 --retry-all-errors --retry-delay 3 --continue-at - "$MODEL_URL" -o "$MODEL"
else
  echo "Model file is already present; keeping existing file."
fi
ACTUAL_BYTES=$(stat -c%s "$MODEL" 2>/dev/null || wc -c < "$MODEL")
if [ "$ACTUAL_BYTES" -lt 1500000000 ]; then
  echo "Model download is incomplete ($ACTUAL_BYTES bytes). Re-run this script to resume."
  exit 1
fi

if [ ! -d "$SRC_DIR/.git" ]; then
  git clone --recursive https://github.com/leejet/stable-diffusion.cpp "$SRC_DIR"
else
  git -C "$SRC_DIR" submodule update --init --recursive
fi

echo "Building sd-server (CPU backend, no Vulkan/OpenCL)..."
cmake -S "$SRC_DIR" -B "$SRC_DIR/build-lander" -G Ninja \
  -DCMAKE_BUILD_TYPE=Release \
  -DSD_BUILD_EXAMPLES=ON \
  -DSD_SERVER_BUILD_FRONTEND=OFF \
  -DSD_WEBP=OFF \
  -DSD_WEBM=OFF -DGGML_OPENMP=OFF

cmake --build "$SRC_DIR/build-lander" --target sd-server --parallel 2

cat > "$ROOT/start-server.sh" <<'RUNNER'
#!/data/data/com.termux/files/usr/bin/bash
set -euo pipefail
ROOT="$HOME/lander-local-image"
MODEL="$ROOT/models/dreamshaper-7-lcm-q4_0.gguf"
SERVER="$ROOT/stable-diffusion.cpp/build-lander/bin/sd-server"
if [ ! -x "$SERVER" ]; then echo "sd-server not found. Run setup.sh first."; exit 1; fi
if [ ! -f "$MODEL" ]; then echo "Model file not found: $MODEL"; exit 1; fi
termux-wake-lock 2>/dev/null || true
exec "$SERVER" --model "$MODEL" --listen-ip 127.0.0.1 --listen-port 1234 --steps 6 --sampling-method lcm --scheduler lcm --cfg-scale 1.5 -W 512 -H 512
RUNNER
chmod +x "$ROOT/start-server.sh"

echo
echo "Setup finished."
echo "Start the local engine with:"
echo "  bash $ROOT/start-server.sh"
echo "Then open http://127.0.0.1:1234 in the phone browser."
echo "The server listens on localhost only; it is NOT exposed to the internet."
