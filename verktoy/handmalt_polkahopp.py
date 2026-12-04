"""Lager alle bildene i Polkahopp på nytt i én felles håndmalt stil (bildebok med gouache/akvarell).

To måter (begge med lokal ComfyUI på 127.0.0.1:8188, kjør med ComfyUIs egen Python):
  python handmalt_polkahopp.py                      # edit: maler om de bildene som finnes (beholder motiv og komposisjon)
  python handmalt_polkahopp.py --modus ny           # ny: lager bildene fra tekstbeskrivelsene
  python handmalt_polkahopp.py "notteknekkeren_*"   # bare noen bilder (navn eller mønster)
  python handmalt_polkahopp.py --liste              # skriv ut alle navn og prompter, uten å lage noe
Valg: --count N (varianter per bilde, standard 1), --installer (lagre rett i spill/polkahopp/assets).

Uten --installer havner alt i verktoy/raw/handmalt/<navn>_<seed>.png, så du kan se dem gjennom og velge.
Med --installer lagres bakgrunner, bokbilder og kapittelbilder rett som .jpg i riktig størrelse. Figurene
(fig_*, hero*, pepperkake, stjerne) må alltid klippes ut med cutout_rgba.py (i WSL) før de legges inn, f.eks.
  python cutout_rgba.py 300 raw/handmalt/fig_rein_123.png ../spill/polkahopp/assets/fig_rein.png
"""
import argparse
import fnmatch
import io
import json
import random
import sys
import time
from pathlib import Path

sys.path.insert(0, str(Path(__file__).resolve().parent))
import gen_assets as ga  # noqa: E402
import gen_jul  # noqa: E402
from gen_kap import clean  # noqa: E402
from PIL import Image  # noqa: E402

HERE = Path(__file__).resolve().parent
ASSETS = HERE.parent / "spill" / "polkahopp" / "assets"
RAW = ga.RAW / "handmalt"

# Felles stil for alt. Ingen kunstnernavn, bare beskrivelse av teknikken.
STIL = ("Hand-painted semi-realistic storybook illustration in gouache and oil paint, "
        "natural proportions, believable gentle faces with natural-sized softly painted eyes and a light natural blush, "
        "visible painterly brush strokes, softened details, no photographic texture, "
        "warm limited christmas palette of cranberry red, pine green, mustard yellow, cream and soft night blue, "
        "warm candlelight glow, cozy, calm and tender, like a classic illustrated fairy tale book")
# Tidligere sto det «small dark dot eyes, rosy cheeks» og «warm textured paper, paper grain». Det ga
# knappeøyne, røde flekker på kinnene og flekkete bakgrunn (Nøtteknekkeren 2, 2026-12-04). Brukeren vil ha
# «litt realisme, håndmalt»: naturlige proporsjoner, malt, men ikke fotografisk. «Cream paper» ga kremhvit
# himmel og bakgrunn, og «edges ... to the frame» ga en hvit ramme rundt bildet.
# Til kapittelbildene: teksten vises over den nedre delen, så den må være rolig.
SCENE = ("One single continuous painting that fills the whole frame, wide and airy composition with the characters "
         "fairly small, calm darker and simpler tones toward the bottom.")
FIGUR = ("Single character, full body, centered, on a plain flat pure white background, no ground shadow, "
         "clean edges so it can be cut out")
NEG = ("photo, photorealistic, photographic skin texture, 3d render, CGI, plastic, glossy, airbrushed, "
       "smooth digital gradients, hyperdetailed, sharp focus, bokeh, lens flare, anime, manga, uncanny, creepy, scary, "
       "text, title, caption, words, letters, numbers, typography, logo, watermark, signature, poster, book cover, "
       "panels, split screen, collage, frame, border, blurry, lowres, button eyes, dot eyes, black bead eyes, "
       "red cheek circles, stained paper, rough unfinished edges, dry brush scratches")

BAKGRUNN = "Keep the same background colors, sky and light. The painting fills the entire image edge to edge with no border, no margin and no frame."
# Edit-prompten maler om et eksisterende bilde og holder motivet likt.
EDIT = ("Repaint this entire picture as a {stil}. Keep exactly the same scene, composition, characters, number of "
        "characters, poses, clothing colors and layout{ekstra}. Replace any photographic, glossy or 3D look with "
        "painterly gouache and visible brush strokes. Paint the faces softly with natural-sized eyes, keep each person's expression. Keep the same background colors, sky and light. The painting fills the entire image edge to edge with no border, no margin and no frame. No text.")


def targets():
    """Alle bildene i Polkahopp: navn -> (fil, type, beskrivelse, bredde, høyde)."""
    kap = json.loads((HERE / "kap_bilder.json").read_text(encoding="utf-8"))
    out = {}
    for f in sorted((ASSETS / "kap").glob("*.jpg")):
        out[f.stem] = (f, "kap", kap.get(f.stem, ""), 768, 1344)
    for name, (subject, w, h) in gen_jul.ASSETS.items():
        f = ASSETS / f"{name}.jpg"
        if f.exists():
            out[name] = (f, "scene", subject.split(". ")[0] if name.startswith("bok_") else subject.replace(gen_jul.BG, ""), w, h)
            continue
        f = ASSETS / f"{name}.png"
        if f.exists():
            out[name] = (f, "figur", subject, w, h)
    return out


def prompt_ny(kind, subject):
    if kind == "kap":
        return f"{clean(subject)} {SCENE} {STIL}."
    if kind == "figur":
        # De gamle figurbeskrivelsene er laget for kawaii-klistremerkestil; tonen ned til bildebok.
        subject = (subject.replace("cute chibi ", "cute little ").replace("big sparkling happy eyes", "happy eyes")
                   .replace("big sparkling eyes, ", "").replace("big sparkling eyes", ""))
        return f"{subject}. {FIGUR}. {STIL}."
    return f"{subject.strip().rstrip('.')}. {STIL}."


# Rettelser for enkeltbilder: feil i originalbildet som ellers blir med når det males om.
FIKS = {
    "notteknekkeren_2": ("Fix the nutcracker: it is one solid classic wooden nutcracker soldier toy whose two arms are "
                         "firmly attached at its shoulders and hang straight down along its sides, ending in small "
                         "painted wooden hands. The girl hugs it with both of her own hands clearly in front of it, "
                         "with five fingers each. Red jacket with gold buttons, black hat, white beard."),
    "notteknekkeren_3": ("Keep the mouse king exactly as in the original: one furry grey mouse body without any clothes, "
                         "with the same number of crowned heads as in the original, no extra heads or extra mice."),
    "kvernen_5": ("Keep the ship exactly as in the original: an empty old sailing ship with a big white pile of salt "
                  "and the small grinding mill on deck. No people, no children and no lights on the ship."),
    "snodronningen_7": ("Keep the clothes exactly as they are: the boy Kai wears a blue knitted sweater and a grey knitted "
                        "hat, the girl Gerda wears a red coat."),
    "grantreet_1": "Keep the tree trunks natural brown and grey. No candles or lights on the trees.",
}
# Bokomslagene var tegnet i blank tegneseriestil. De må males helt om for å passe til kapittelbildene.
OMSLAG = ("Fully repaint the glossy cartoon look into the same painterly semi-realistic oil and gouache style as a "
          "classic illustrated fairy tale book: natural proportions, softer realistic shading, visible brush strokes, "
          "no thick cartoon outlines, no shiny plastic look.")


def prompt_edit(kind, name=""):
    ekstra = {"kap": ", including the calm, darker lower part", "figur": " and the plain white background",
              "scene": ""}[kind]
    p = EDIT.format(stil=STIL, ekstra=ekstra)
    if kind == "figur":
        # Figurene skal klippes ut: bare figuren på helt hvit bakgrunn, ingen scene rundt
        p = p.replace(BAKGRUNN, "Keep only this one single character on a plain flat pure white background, with nothing "
                      "else in the picture: no scenery, no other characters, no objects, no lights.")
    if name.startswith("bok_"):
        p = f"{p} {OMSLAG}"
    return f"{p} {FIKS[name]}" if name in FIKS else p


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*", help="navn eller mønster, f.eks. notteknekkeren_* eller fig_*")
    ap.add_argument("--modus", choices=["edit", "ny"], default="edit")
    ap.add_argument("--count", type=int, default=1)
    ap.add_argument("--installer", action="store_true")
    ap.add_argument("--liste", action="store_true")
    args = ap.parse_args()
    alle = targets()
    names = [n for n in alle if not args.names or any(fnmatch.fnmatch(n, p) for p in args.names)]
    if args.liste:
        for n in names:
            _, kind, subject, w, h = alle[n]
            print(f"{n} ({kind}, {w}x{h}):\n  {prompt_ny(kind, subject) if args.modus == 'ny' else prompt_edit(kind, n)}\n")
        return
    RAW.mkdir(parents=True, exist_ok=True)
    jobs = [n for n in names for _ in range(args.count)]
    for k, name in enumerate(jobs, 1):
        src, kind, subject, w, h = alle[name]
        seed = random.randint(0, 2**31)
        t0 = time.time()
        if args.modus == "edit":
            img = Image.open(src)
            if img.mode == "RGBA":  # figurer: legg på hvit bakgrunn før redigering
                bg = Image.new("RGB", img.size, "white")
                bg.paste(img, mask=img.split()[3])
                img = bg
            tmp = RAW / f"_inn_{name}.png"
            img.convert("RGB").save(tmp)
            data = ga.run_one(ga.edit_workflow(ga.upload(tmp), prompt_edit(kind, name), seed))[0]
            tmp.unlink(missing_ok=True)
        else:
            data = ga.run_one(ga.workflow(prompt_ny(kind, subject), NEG, seed, w, h))[0]
        out = RAW / f"{name}_{seed}.png"
        out.write_bytes(data)
        if args.installer and kind != "figur":
            size = Image.open(src).size
            Image.open(io.BytesIO(data)).convert("RGB").resize(size, Image.LANCZOS).save(
                src, quality=80, optimize=True, progressive=True)
        print(f"[{k}/{len(jobs)}] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
