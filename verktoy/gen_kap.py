"""Lager bakgrunnsbildene til kapitlene i Polkahopp med lokal ComfyUI (Qwen-Image 2512).

Bildebeskrivelsene ligger i kap_bilder.json ({"<bok>_<kapittel>": "scene ..."}). Kjør mens ComfyUI kjører på 127.0.0.1:8188:
  python gen_kap.py [navn ...] [--force]
Hvert bilde lagres som spill/polkahopp/assets/kap/<navn>.jpg (stående 768x1344) og som rå PNG i verktoy/raw/.
Bilder som finnes fra før hoppes over, med mindre --force er gitt.
"""
import argparse
import io
import json
import random
import re
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_assets as ga  # noqa: E402
from PIL import Image  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "spill" / "polkahopp" / "assets" / "kap"
# Ord som «game», «storybook» og «upper third» fikk modellen til å skrive titler i bildet og dele det i to paneler.
STYLE = ("One single continuous seamless painting that fills the whole tall frame, wide and airy composition with "
         "the characters fairly small, calm darker tones toward the bottom. Soft painted gouache illustration, "
         "old-fashioned christmas mood, warm candlelight colors, cozy and gentle.")
NEG_EXTRA = ("text, title, caption, words, letters, typography, poster, book cover, panels, split screen, two images, "
             "diptych, comic panels, collage, frame, border, ")


def clean(prompt):
    """Fjerner layout-setninger ("upper third", "the lower part ...") fra beskrivelsen."""
    keep = [s for s in re.split(r"(?<=\.)\s+", prompt)
            if not re.search(r"\b(lower|below|bottom|middle)\b", s, re.I)]
    out = " ".join(keep) or prompt
    out = re.sub(r"^(In|At) the (upper|top)[^,]*,\s*", "", out, flags=re.I)
    out = re.sub(r"\s*\b(in|at) the (upper|top) (third|part|half)( of [^,:]*)?", "", out, flags=re.I)
    return out[0].upper() + out[1:]


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*")
    ap.add_argument("--force", action="store_true")
    args = ap.parse_args()
    prompts = json.loads((HERE / "kap_bilder.json").read_text(encoding="utf-8"))
    names = args.names or list(prompts)
    todo = [n for n in names if args.force or not (OUT / f"{n}.jpg").exists()]
    OUT.mkdir(parents=True, exist_ok=True)
    ga.RAW.mkdir(parents=True, exist_ok=True)
    neg = NEG_EXTRA + ga.NEG.replace("scenery", "")
    for k, name in enumerate(todo, 1):
        seed = random.randint(0, 2**31)
        t0 = time.time()
        img = ga.run_one(ga.workflow(f"{clean(prompts[name])} {STYLE}", neg, seed, 768, 1344))[0]
        (ga.RAW / f"kap_{name}_{seed}.png").write_bytes(img)
        Image.open(io.BytesIO(img)).convert("RGB").save(OUT / f"{name}.jpg", quality=80, optimize=True, progressive=True)
        print(f"[{k}/{len(todo)}] {name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
