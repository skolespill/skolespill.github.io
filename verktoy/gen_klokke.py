"""Lager håndmalte klokkebilder til klokkespillet med lokal ComfyUI (Qwen-Image 2512).

Kjør mens ComfyUI kjører på 127.0.0.1:8188:
  python gen_klokke.py [navn ...] [--count 2]
Bildene havner i verktoy/raw/klokke/<navn>_<seed>.png. Velg beste og klipp ut med cutout_rgba.py.

Urskivene er tomme (ingen tall, ingen visere) og skjermene på de digitale klokkene er blanke. Tall og visere
tegnes av spillet oppå bildet, så de alltid er riktige og lette å lese.
"""
import argparse
import random
import time

import gen_assets as ga

RAW = ga.RAW / "klokke"

# Samme håndmalte stil som i Polkahopp, men uten julefarger.
STIL = ("Hand-painted children's picture book illustration in gouache and watercolor on warm textured paper, "
        "visible soft brush strokes and paper grain, gentle hand-drawn colored pencil outlines, simplified rounded "
        "shapes, warm friendly palette, cozy and calm, like a classic Scandinavian picture book")
OBJEKT = ("Single object, seen straight from the front, perfectly symmetrical, centered, filling most of the frame, "
          "on a plain flat pure white background, no ground shadow, clean edges so it can be cut out")
TOM_SKIVE = ("The dial is one large completely empty plain cream-colored circle: no numbers, no numerals, no hands, "
             "no pointers, no tick marks, no center pin, no face, nothing at all painted on the dial")
TOM_SKJERM = ("The screen is one large wide completely empty flat dark navy blue rectangle that fills most of the "
              "front: no digits, no numbers, no colon, no symbols, no reflections, nothing at all on the screen")
NEG = ("numbers, numerals, digits, roman numerals, clock hands, pointers, tick marks, text, letters, typography, "
       "logo, watermark, signature, photo, photorealistic, 3d render, CGI, plastic, glossy, airbrushed, "
       "smooth digital gradients, face, eyes, mouth, perspective, tilted, angled view, multiple objects, cropped, "
       "cut off, scenery, room, wall, table, blurry, lowres")

FIGUR = ("Single character, full body, standing, facing the viewer, centered, on a plain flat pure white background, "
         "no ground shadow, clean edges so it can be cut out. Simple friendly face with small dark dot eyes, rosy "
         "cheeks and a soft smile")
TING = ("Single object, centered, filling most of the frame, on a plain flat pure white background, no ground shadow, "
        "clean edges so it can be cut out")
NEG_FIGUR = ("photo, photorealistic, realistic fur, 3d render, CGI, plastic, glossy, airbrushed, smooth digital "
             "gradients, anime, manga, uncanny, creepy, scary, text, letters, numbers, logo, watermark, signature, "
             "multiple characters, cropped, cut off, scenery, room, background, frame, border, blurry, lowres")
NEG_SCENE = ("photo, photorealistic, 3d render, CGI, plastic, glossy, airbrushed, smooth digital gradients, people, "
             "characters, animals, text, letters, numbers, numerals, logo, watermark, signature, frame, border, "
             "panels, collage, blurry, lowres")

# navn -> (beskrivelse, bredde, høyde, type). Typene: klokke (tom skive/skjerm), figur, ting, scene.
ASSETS = {
    "rund_tre": (f"A round wall clock with a thick warm honey-colored wooden rim. {TOM_SKIVE}", 1024, 1024, "klokke"),
    "rund_bla": (f"A round wall clock with a thick painted teal blue rim with a thin cream inner edge. {TOM_SKIVE}",
                 1024, 1024, "klokke"),
    "rund_vekker": ("An old-fashioned round red alarm clock with two small round bells and a little hammer on top "
                    f"and two short feet. {TOM_SKIVE}", 1024, 1024, "klokke"),
    "digital_tre": ("A wide rectangular digital alarm clock with a chunky rounded warm honey-colored wooden case "
                    f"and two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    "digital_bla": ("A wide rectangular digital alarm clock with a chunky rounded teal blue painted case, a small "
                    f"cream snooze button on top and two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    "digital_vekker": ("A wide rectangular retro digital clock radio with a chunky rounded red painted case and "
                       f"two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    # Verkstedet. Øverst en rolig vegg (der vinduet og kunden legges oppå), nederst en stor tom arbeidsbenk.
    "bg_verksted": ("Vertical interior of a cozy old clockmaker's workshop. The top third is a calm warm ochre "
                    "plastered wall with one simple wooden shelf high up holding a few small tools, jars and brass "
                    "gears. The lower two thirds of the picture is one big empty wooden workbench top seen from "
                    "slightly above, plain warm brown wood planks with soft grain, nothing lying on it. Soft warm "
                    "lamp light, calm and uncluttered, no clocks, no window", 768, 1344, "scene"),
    # Vinduet: rutene er ensfarget grønne og byttes ut med himmel i spillet.
    "vindu": ("A simple cozy wooden window frame with a rounded arched top, thick warm brown wood, divided into "
              "four panes by one vertical and one horizontal wooden bar, a small wooden window sill at the bottom. "
              "All four glass panes are completely flat solid pure bright green (chroma key green), with no "
              "reflections and nothing visible through them", 1024, 1024, "ting"),
    "tannhjul": ("A single shiny golden brass gear cog wheel with eight chunky teeth and a round hole in the middle, "
                 "seen straight from the front", 1024, 1024, "ting"),
    "maskot": ("A cute round red alarm clock character with two small bells on top, two short legs with little "
               "shoes and two small arms waving happily, a big plain cream dial as its face with only small dark "
               "dot eyes, rosy cheeks and a happy smile, no numbers and no hands on the dial", 1024, 1024, "figur"),
    # Kundene
    "kunde_rev": ("A friendly red fox wearing a mustard yellow scarf", 1024, 1024, "figur"),
    "kunde_ugle": ("A friendly round brown owl wearing small round glasses and a little green bow tie", 1024, 1024, "figur"),
    "kunde_kanin": ("A friendly white rabbit wearing a soft blue knitted sweater", 1024, 1024, "figur"),
    "kunde_bjorn": ("A friendly chubby brown bear wearing a red knitted hat", 1024, 1024, "figur"),
    "kunde_pinnsvin": ("A friendly little hedgehog wearing a tiny green backpack", 1024, 1024, "figur"),
    "kunde_katt": ("A friendly orange tabby cat wearing a teal blue neckerchief", 1024, 1024, "figur"),
    "kunde_elg": ("A friendly young moose with small rounded antlers wearing a striped red and cream scarf", 1024, 1024, "figur"),
    "kunde_ekorn": ("A friendly red squirrel with a big fluffy tail wearing a small brown satchel bag", 1024, 1024, "figur"),
    # Pynt til verkstedet
    "pynt_plante": ("A green leafy potted plant in a round terracotta pot", 1024, 1024, "ting"),
    "pynt_lampe": ("A cozy hanging ceiling lamp with a mustard yellow metal shade on a short cord, the lamp is lit "
                   "and glowing warmly", 1024, 1024, "ting"),
    "pynt_gjokur": ("A small wooden cuckoo clock house with a pointed roof, carved leaves, a tiny closed door at the "
                    "top and two pine cone weights hanging below on chains, where the dial would be there is only a "
                    "plain empty cream circle", 1024, 1024, "ting"),
    "pynt_vimpler": ("A string of colorful triangular fabric bunting flags hanging in a gentle curve, red, mustard "
                     "yellow, teal and cream flags, wide horizontal garland", 1472, 640, "ting"),
    "pynt_kattunge": ("A small gray kitten curled up sleeping peacefully on a round red cushion, eyes closed",
                      1024, 1024, "figur"),
}


def bygg(name):
    subject, w, h, kind = ASSETS[name]
    if kind == "klokke":
        return f"{subject}. {OBJEKT}. {STIL}.", NEG, w, h
    if kind == "figur":
        return f"{subject}. {FIGUR}. {STIL}.", NEG_FIGUR, w, h
    if kind == "ting":
        return f"{subject}. {TING}. {STIL}.", NEG_FIGUR + ", face, eyes", w, h
    return f"{subject}. One single continuous painting that fills the whole frame. {STIL}.", NEG_SCENE, w, h


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*", default=list(ASSETS))
    ap.add_argument("--count", type=int, default=2)
    args = ap.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    jobs = [n for n in args.names for _ in range(args.count)]
    for k, name in enumerate(jobs, 1):
        prompt, neg, w, h = bygg(name)
        seed = random.randint(0, 2**31)
        t0 = time.time()
        img = ga.run_one(ga.workflow(prompt, neg, seed, w, h))[0]
        out = RAW / f"{name}_{seed}.png"
        out.write_bytes(img)
        print(f"[{k}/{len(jobs)}] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
