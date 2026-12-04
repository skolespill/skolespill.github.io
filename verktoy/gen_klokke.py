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
    # Flere klokker til butikken
    "rund_gronn": ("A round wall clock with a thick mint green painted rim decorated with small white polka dots. "
                   f"{TOM_SKIVE}", 1024, 1024, "klokke"),
    "digital_gronn": ("A wide rectangular digital alarm clock with a chunky rounded mint green painted case "
                      f"decorated with small white polka dots, and two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    "rund_stjerne": ("A round wall clock with a thick deep purple painted rim decorated with small yellow painted "
                     f"stars. {TOM_SKIVE}", 1024, 1024, "klokke"),
    "digital_stjerne": ("A wide rectangular digital alarm clock with a chunky rounded deep purple painted case "
                        f"decorated with small yellow painted stars, and two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    "rund_katt": ("A round wall clock shaped like a cat: a thick orange striped rim with two small pointed cat ears "
                  f"on top and a short curled striped tail hanging below. {TOM_SKIVE}", 1024, 1024, "klokke"),
    "digital_katt": ("A wide rectangular digital alarm clock with a chunky rounded orange striped case with two "
                     f"small pointed cat ears on top and two short paw feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    "rund_gull": ("A fancy round wall clock with a thick shiny golden brass rim with a ring of small round rivets. "
                  f"{TOM_SKIVE}", 1024, 1024, "klokke"),
    "digital_gull": ("A wide rectangular digital alarm clock with a chunky rounded shiny golden brass case with "
                     f"small round rivets along the edge, and two short feet. {TOM_SKJERM}", 1344, 768, "klokke"),
    # Verkstedet. Øverst en rolig vegg (der vinduet og kunden legges oppå), nederst en stor tom arbeidsbenk.
    "bg_verksted": ("Vertical interior of a cozy old clockmaker's workshop. The top third is a calm warm ochre "
                    "plastered wall with one simple wooden shelf high up holding a few small tools, jars and brass "
                    "gears. The lower two thirds of the picture is one big empty wooden workbench top seen from "
                    "slightly above, plain warm brown wood planks with soft grain, nothing lying on it. Soft warm "
                    "lamp light, calm and uncluttered, no clocks, no window", 768, 1344, "scene"),
    # Roligere variant uten hylle: klokkene, vinduet og kunden ligger oppå veggen.
    "bg_vegg": ("Vertical interior of a cozy old clockmaker's workshop, seen straight from the front. The upper "
                "60 percent of the picture is one calm, completely empty warm ochre plastered wall with soft "
                "watercolor texture, nothing hanging on the wall, no shelves, no objects. The lower 40 percent is "
                "one wide sturdy wooden workbench seen from the front and slightly from above, with a deep plain "
                "top of warm brown planks and nothing lying on it. Soft warm even light, calm and uncluttered, "
                "no clocks, no window, no lamp, no tools", 768, 1344, "scene"),
    # Hele butikken sett fra bak disken: rommet øverst (der vindu, kunde og pynt legges oppå), disken nederst.
    "bg_butikk": ("Vertical picture of a cozy old clockmaker's shop, seen from behind the shop counter and looking "
                  "straight into the small shop room. The upper 40 percent of the picture shows the shop room "
                  "straight from the front: a calm warm ochre plastered back wall with low wooden wainscot panels, "
                  "a wooden plank floor, and a simple wooden entrance door with a small brass bell at the far right. "
                  "The rest of the back wall is empty. The lower 60 percent of the picture is the wide wooden shop "
                  "counter top seen from above, filling the whole width, plain warm brown planks with soft grain, "
                  "with a clear straight front edge against the room, nothing lying on it. Soft warm light, calm "
                  "and uncluttered, no window, no clocks, no shelves, no lamp, no objects", 768, 1344, "scene"),
    # Bredt bilde av rommet bak disken. Brukes som stripa øverst i spillet.
    "bg_rom": ("Wide horizontal picture of the inside of a cozy old clockmaker's shop, seen straight from the front "
               "from behind the shop counter, flat frontal view of the back wall. A calm warm ochre plastered back "
               "wall with low wooden wainscot panels along the bottom, a strip of wooden plank floor below it, and "
               "one simple closed wooden entrance door with a small brass bell above it at the far right side. "
               "The large left and middle part of the wall is completely empty and plain. Along the very bottom "
               "edge of the picture runs the straight back edge of a wooden shop counter. Soft warm light, calm "
               "and uncluttered, no window, no clocks, no shelves, no lamp, no furniture, no objects", 1536, 768, "scene"),
    # Hele spillbildet: vi står bak disken og ser inn i butikken. Diskplata fyller nedre halvdel.
    "bg_disk": ("Vertical picture of an empty cozy old clockmaker's shop with nobody in it. The top 40 percent of "
                "the picture shows the back wall of the shop room straight from the front: calm warm ochre "
                "plaster, low wooden wainscot panels, and one closed wooden entrance door with a small brass bell "
                "above it at the right side, the rest of the wall empty. Directly below the wall, the bottom 60 "
                "percent of the picture is one huge wooden table top seen from directly above, made of wide warm "
                "brown horizontal planks with soft grain, filling the whole width and continuing out of the bottom "
                "of the picture. The far edge of the table top is one straight horizontal line across the whole "
                "picture. Only the flat top surface is visible, no table legs, no front panel, no floor in the "
                "lower part. Soft warm light, calm and uncluttered, no people, no window, no clocks, no shelves, "
                "no lamp, nothing on the table", 768, 1344, "scene"),
    # Rommet bak disken som en ordentlig klokkebutikk, bredt bilde
    "bg_klokkebutikk": ("Wide horizontal picture of the inside of a cozy old clockmaker's shop full of clocks, seen "
                        "straight from the front from behind the shop counter, flat frontal view of the back wall. "
                        "At the far left stands a tall wooden grandfather clock with a brass pendulum. In the middle "
                        "the warm ochre wall has wooden shelves filled with many different small clocks: mantel "
                        "clocks, alarm clocks with bells, pocket watches on hooks, and a carved wooden cuckoo clock "
                        "with pine cone weights hanging on the wall, plus a few brass gears and small clockmaker "
                        "tools. At the far right is the wooden entrance door with a small brass bell above it. Low "
                        "wooden wainscot panels along the bottom of the wall. Along the very bottom edge of the "
                        "picture runs the straight back edge of a wooden shop counter. Soft warm lamp light, "
                        "charming and tidy, clearly a clock shop", 1536, 768, "scene"),
    # Klokkebutikken sett fra klokkemakerens side: over disken, utover gulvet og mot inngangsdøra
    "bg_utsyn": ("Wide horizontal picture of the inside of a cozy old clockmaker's shop, seen from the "
                 "clockmaker's place behind the shop counter, looking out across the shop floor toward the "
                 "entrance. Along the very bottom edge of the picture runs the straight back edge of the wooden "
                 "counter top. Beyond the counter is an open wooden plank floor with a small woven doormat, "
                 "reaching back to the far wall. In the far wall, right of the middle, is the shop entrance: a "
                 "wooden door with small glass panes and a brass bell above it. To the far left stands a tall "
                 "wooden grandfather clock with a brass pendulum. On the warm ochre wall hang a carved cuckoo "
                 "clock with pine cone weights, a few round wall clocks and a shelf with small mantel clocks and "
                 "alarm clocks. The left middle part of the wall is plain and empty. Low wooden wainscot panels. "
                 "The far wall is clearly several steps away from the counter, with open floor in between. Soft "
                 "warm lamp light, charming and tidy, clearly a clock shop, nobody in the room", 1536, 768, "scene"),
    # Julepynt til butikken
    "jul_tre": ("A small cozy decorated Christmas tree in a red pot, with a yellow star on top, red and gold "
                "baubles and warm glowing lights", 1024, 1024, "ting"),
    "jul_stjerne": ("A traditional Scandinavian paper Christmas star lamp with seven points, warm yellow and glowing "
                    "softly, hanging from a short thin cord", 1024, 1024, "ting"),
    "jul_lys": ("A string of warm glowing Christmas fairy lights with small round bulbs in red, yellow and green on "
                "a dark green wire, hanging in two gentle curves, wide horizontal garland", 1472, 640, "ting"),
    "jul_krans": ("A round green pine Christmas wreath with a big red bow, red berries and small pine cones",
                  1024, 1024, "ting"),
    "jul_gaver": ("A small pile of three wrapped Christmas presents in red, green and gold paper with ribbons and bows",
                  1024, 1024, "ting"),
    "jul_nisse": ("A small Scandinavian Christmas gnome nisse with a tall pointed red hat pulled down over the eyes, "
                  "a big round nose and a long white beard, gray clothes", 1024, 1024, "figur"),
    "jul_pepperkakehus": ("A small gingerbread house decorated with white icing, colorful candies and a dusting of "
                          "powdered sugar snow on the roof", 1024, 1024, "ting"),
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


# Veggfarger til butikken: den valgte bakgrunnen males om med Qwen-Image-Edit, alt annet skal være likt.
VEGG = "bg_vegg_1654721757.png"
EDIT = ("Change only the color of the plastered wall to {farge}. Keep the same soft watercolor texture on the wall. "
        "Keep the wooden workbench, the floor, the composition and everything else exactly the same.")
EDITS = {
    "bg_gronn": "a soft sage green",
    "bg_bla": "a soft dusty sky blue",
    "bg_rosa": "a soft dusty rose pink",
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
    ap.add_argument("names", nargs="*", default=list(ASSETS) + list(EDITS))
    ap.add_argument("--count", type=int, default=2)
    args = ap.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    jobs = [n for n in args.names for _ in range(args.count)]
    for k, name in enumerate(jobs, 1):
        seed = random.randint(0, 2**31)
        t0 = time.time()
        if name in EDITS:
            img = ga.run_one(ga.edit_workflow(ga.upload(RAW / VEGG), EDIT.format(farge=EDITS[name]), seed))[0]
        else:
            prompt, neg, w, h = bygg(name)
            img = ga.run_one(ga.workflow(prompt, neg, seed, w, h))[0]
        out = RAW / f"{name}_{seed}.png"
        out.write_bytes(img)
        print(f"[{k}/{len(jobs)}] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
