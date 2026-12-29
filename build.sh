set -eu
node_modules/.bin/esbuild rooms.js vendor.js --bundle --format=esm --minify --outdir=assets
cp node_modules/@mediapipe/tasks-vision/wasm/* node_modules/@mediapipe/tasks-vision/vision_bundle.mjs assets/
python3 - <<'PY'
from hashlib import sha256
from pathlib import Path
from urllib.request import urlopen

path = Path("assets/face.task")
checksum = "64184e229b263107bc2b804c6625db1341ff2bb731874b0bcc2fe6544e0bc9ff"
if not path.is_file() or sha256(path.read_bytes()).hexdigest() != checksum:
    url = "https://storage.googleapis.com/mediapipe-models/face_landmarker/face_landmarker/float16/1/face_landmarker.task"
    with urlopen(url,timeout=45) as response:
        model = response.read(4194304)
    if sha256(model).hexdigest() != checksum:
        raise SystemExit("Model checksum mismatch")
    path.write_bytes(model)
PY
