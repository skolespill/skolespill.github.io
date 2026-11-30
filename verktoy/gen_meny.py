"""Lager bakgrunnsbildet til spillmenyen (index.html) med lokal ComfyUI (Qwen-Image).

Kjør mens ComfyUI kjører på 127.0.0.1:8188:
  python gen_meny.py [antall]
Lager <antall> varianter (standard 3) som verktoy/raw/meny_<seed>.png. Velg den beste og lagre den som
assets/meny_bg.jpg (bred) med lagre(), f.eks.
  python -c "import sys; sys.path.insert(0, '.'); import gen_meny; gen_meny.lagre('raw/meny_123.png')"
"""
import io
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_assets as ga  # noqa: E402
from PIL import Image  # noqa: E402

HERE = Path(__file__).resolve().parent
OUT = HERE.parent / "assets"

PROMPT = ("A wide, bright and cheerful fantasy landscape for children: soft rolling green hills under a big clear "
          "light-blue sky with a few fluffy white clouds, a winding path of colorful stepping stones, a small "
          "candy village with gingerbread houses, lollipop trees and giant cupcakes on the left hill, a cozy little "
          "red norwegian cabin with snow on the roof and a decorated christmas tree on the right hill, a few "
          "stacked storybooks and pencils like tiny towers, balloons and a kite far away. The whole center and top "
          "of the picture is open, calm sky. Soft painted gouache children's book illustration, pastel colors, "
          "warm sunlight, gentle and happy, no characters.")
NEG = ("text, title, caption, words, letters, numbers, typography, logo, watermark, signature, poster, panels, "
       "split screen, frame, border, people, faces, dark, scary, gloomy, ")


def lagre(png_path):
    """Lagrer et valgt rå-bilde som assets/meny_bg.jpg."""
    OUT.mkdir(parents=True, exist_ok=True)
    img = Image.open(png_path).convert("RGB")
    img.save(OUT / "meny_bg.jpg", quality=78, optimize=True, progressive=True)


def main():
    n = int(sys.argv[1]) if len(sys.argv) > 1 else 3
    ga.RAW.mkdir(parents=True, exist_ok=True)
    for k in range(n):
        seed = random.randint(0, 2**31)
        t0 = time.time()
        img = ga.run_one(ga.workflow(PROMPT, NEG, seed, 1664, 928))[0]
        p = ga.RAW / f"meny_{seed}.png"
        p.write_bytes(img)
        print(f"[{k+1}/{n}] {p} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
