"""Lager bildene til Polkahopp (julelesing) med lokal ComfyUI (Qwen-Image 2512).

Gjenbruker oppsettet fra gen_assets.py. Kjør med ComfyUIs egen Python mens ComfyUI kjører på 127.0.0.1:8188:
  python gen_jul.py [navn ...] [--count 2]
Bildene havner i verktoy/raw/jul_<navn>_<seed>.png (ikke i git). Velg beste og klipp ut med cutout_rgba.py.
"""
import argparse
import random
import sys
import time
from pathlib import Path

# ComfyUIs innebygde Python legger ikke skriptmappen i sys.path
sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_assets as ga  # noqa: E402

STYLE = ("cute kawaii 2D mobile game asset for young children, sticker style, soft thick dark-brown outline, "
         "smooth cel shading, glossy highlights, warm cozy christmas colors, centered, single object, "
         "plain flat pure white background, no shadow on the ground")
BG = ("children's book illustration, soft painted style, warm and cozy, gentle, no text, no letters")

ASSETS = {
    # Helten: en levende polkagris (candy cane) som hopper over ordene.
    "hero": ("a cute little candy cane character named Polka, a peppermint candy cane with red and white diagonal "
             "stripes and a curved hook on top, big sparkling happy eyes and rosy cheeks on the straight part, small "
             "smile, tiny green knitted scarf, two tiny stubby feet, jumping pose, front view", 1024, 1024),
    "hero_happy": ("a cute little candy cane character, peppermint candy cane with red and white diagonal stripes and "
                   "a curved hook on top, eyes closed in joy like ^ ^, wide open smiling mouth, tiny arms up cheering, "
                   "tiny green knitted scarf, two tiny stubby feet, front view", 1024, 1024),
    "pepperkake": ("a single heart shaped gingerbread cookie with white icing swirl decoration", 1024, 1024),
    "stjerne": ("a shiny golden christmas star ornament with a cute smiling face, sparkles around it", 1024, 1024),
    "gave": ("a single wrapped christmas present box, red paper with white dots, big green satin bow", 1024, 1024),
    "lys": ("a single lit red advent candle with a small warm flame, a sprig of fir and red berries at its base",
            1024, 1024),
    # Figurer i julebutikken. Hele kroppen, står og ser mot høyre.
    "fig_nisse": ("a cute chibi norwegian farm gnome nisse, small old man with long white beard, red pointy knitted "
                  "cap, grey wool jacket and brown knee pants, wooden clogs, holding a small bowl of rice porridge, "
                  "full body standing, three-quarter view facing right", 1024, 1024),
    "fig_rein": ("a cute chibi reindeer calf with soft brown fur, small antlers, a red scarf, big sparkling eyes, "
                 "rosy cheeks, full body standing on all four hooves, side view facing right", 1024, 1024),
    "fig_snomann": ("a cute chibi snowman with a carrot nose, coal buttons, a blue knitted hat and red scarf, stick "
                    "arms waving, full body, three-quarter view facing right", 1024, 1024),
    "fig_pepperkakemann": ("a cute chibi gingerbread man cookie character with white icing details, gumdrop buttons, "
                           "big happy eyes, waving, full body standing, front view", 1024, 1024),
    "fig_marsipangris": ("a cute chibi pink marzipan pig candy with a little red bow, shiny sugary surface, big "
                         "sparkling eyes, full body standing on four legs, side view facing right", 1024, 1024),
    "fig_isbjorn": ("a cute chibi polar bear cub with fluffy white fur, a red and white knitted christmas sweater, big "
                    "sparkling eyes, rosy cheeks, full body standing on hind legs, three-quarter view facing right",
                    1024, 1024),
    "fig_rev": ("a cute chibi white arctic fox with a big fluffy tail, tiny green elf hat, big sparkling eyes, rosy "
                "cheeks, full body standing on all four paws, side view facing right", 1024, 1024),
    "fig_ugle": ("a cute chibi snowy owl, round white fluffy body with small grey speckles, tiny red scarf, big round "
                 "yellow eyes, full body standing, front view", 1024, 1024),
    # Bakgrunner (stående, 480 bred i spillet).
    "bg_stue": ("vertical background, cozy norwegian living room on christmas eve at night: a stone fireplace with a "
                "warm crackling fire at the bottom, red and white knitted christmas stockings hanging on the mantel, "
                "a decorated christmas tree with warm fairy lights and a star on the side, a window with falling snow "
                "and a red paper star lamp, wooden walls, warm orange glow, calm open middle area. " + BG, 768, 1344),
    "bg_ute": ("vertical background, a small snowy norwegian village at night, red and white wooden houses with "
               "glowing windows and colorful american style christmas lights on the roofs, a big decorated "
               "christmas tree in the town square, green northern lights in a dark blue starry sky, snow covered "
               "fir trees, gentle falling snow, open empty middle sky. " + BG, 768, 1344),
}

# Én illustrasjon per eventyr (liggende, vises over setningen mens man leser).
BOK = ("wide children's picture book illustration, soft painted gouache style, warm cozy christmas mood, "
       "friendly and gentle, no text, no letters")
for _id, _scene in {
    "kjetta": "a big friendly white polar bear sleeping by a warm stove in an old norwegian log farmhouse on "
              "christmas eve, small funny trolls with long noses peeking in through the door, snowy mountains outside",
    "tomten": "a tiny old norwegian farm gnome with a long white beard and red cap walking through deep snow on a "
              "quiet farm at night under a big full moon and stars, red barn, sleeping horse in the stable door",
    "grotnissen": "a little norwegian barn gnome with a red cap happily eating a bowl of rice porridge with a big lump "
                  "of butter in a cozy barn with cows and hay, a girl with a lantern smiling at the door",
    "pepperkakemannen": "a happy gingerbread man running along a snowy country road, an old woman, an old man, a "
                        "cow and a horse running after him laughing, a cottage with smoke from the chimney",
    "julenatt": "a jolly round santa claus with a big sack in a cozy living room at night, filling christmas "
                "stockings hanging on a fireplace mantel, a decorated tree, moonlight through the window",
    "julesang": "a grumpy old victorian man in a nightgown and nightcap smiling for the first time, opening a "
                "window on a snowy christmas morning in an old english street, a small boy with a crutch waving",
    "skomakeren": "two tiny happy elves in new little clothes dancing on a shoemaker's workbench at night, "
                  "candlelight, small finished shoes, an old shoemaker and his wife peeking from the doorway",
    "polkastjerne": "a cute little candy cane character with a green scarf hopping across a cozy living room "
                    "carrying a small golden star, a decorated christmas tree, a sleepy orange cat, a fireplace",
    "kornbandet": "many small cheerful birds, sparrows and bullfinches, eating from a golden sheaf of grain on a "
                  "pole in deep snow outside a red norwegian farmhouse, two girls watching from the window",
    "nordlyset": "a boy and a little candy cane character riding a small wooden sledge flying over a snowy "
                 "norwegian village at night, green and purple northern lights dancing in the sky, glowing houses",
}.items():
    ASSETS["bok_" + _id] = (f"{_scene}. {BOK}", 1344, 768)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*", default=list(ASSETS))
    ap.add_argument("--count", type=int, default=2)
    args = ap.parse_args()
    ga.RAW.mkdir(parents=True, exist_ok=True)
    jobs = [(n, i) for n in args.names for i in range(args.count)]
    for k, (name, _) in enumerate(jobs, 1):
        seed = random.randint(0, 2**31)
        t0 = time.time()
        subject, w, h = ASSETS[name]
        bg = name.startswith(("bg", "bok_"))
        prompt = subject if bg else f"{subject}. {STYLE}"
        neg = ga.NEG.replace("scenery", "") if bg else ga.NEG
        img = ga.run_one(ga.workflow(prompt, neg, seed, w, h))[0]
        out = ga.RAW / f"jul_{name}_{seed}.png"
        out.write_bytes(img)
        print(f"[{k}/{len(jobs)} {100*k//len(jobs)}%] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
