"""Gjør de valgte råbildene fra gen_klokke.py klare for Klokkemakerverkstedet.

Kjør med ComfyUIs egen Python (trenger Pillow og numpy):
  python klokke_assets.py
- Klokkene og vinduet klippes ut her (hvit bakgrunn fylles fra hjørnene, grønne ruter blir gjennomsiktige).
- Skiva på rundklokkene og skjermen på de digitale måles, og målene skrives til spill/klokkemaker/stiler.js,
  slik at spillet tegner tall, visere og sifre på riktig sted.
- Figurer og pynt klippes ut med cutout_rgba.py (BiRefNet i WSL), se VALGT_FIGUR nederst.
"""
import json
from pathlib import Path

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

HERE = Path(__file__).resolve().parent
RAW = HERE / "raw" / "klokke"
UT = HERE.parent / "spill" / "klokkemaker"
ASSETS = UT / "assets"

# Hvilken variant (seed) som brukes av hvert bilde
VALGT = {
    "rund_tre": 1591620238, "rund_bla": 30830198, "rund_vekker": 1060744161,
    "rund_gronn": 1976511701, "digital_gronn": 822195904, "rund_stjerne": 1386725719, "digital_stjerne": 18934445,
    "rund_katt": 477783262, "digital_katt": 950055673, "rund_gull": 1510516081, "digital_gull": 1913899282,
    "digital_tre": 1689029655, "digital_bla": 230858825, "digital_vekker": 1282164507,
    "vindu": 1881537748, "bg_disk": 1227392057, "bg_utsyn": 1346491687,
}
NAVN = {"tre": "Treklokka", "bla": "Blåklokka", "gronn": "Grønnklokka", "vekker": "Vekkerklokka",
        "stjerne": "Stjerneklokka", "katt": "Katteklokka", "gull": "Gullklokka"}
PRIS = {"tre": 0, "bla": 12, "gronn": 16, "vekker": 25, "stjerne": 30, "katt": 35, "gull": 45}
# Bakgrunnen: rommet er bg_utsyn (klokkebutikken sett fra klokkemakerens side) ned til diskkanten (ROM_BUNN).
# Over rommet legges litt ekstra tak (TAK), som ligger bak knappene øverst. Diskplata (BG_DISK) hentes fra
# bg_disk og strekkes nedover så den fyller resten av skjermen.
ROM_BUNN = 606
EGEN_DISK = 696  # så langt ned går diskplata i rombildet
TAK = 0.28       # hvor stor del av høyden over diskkanten som er ekstra tak
BG_DISK = (770, 1118)
BG_KANT = 0.313  # samme tall som BG_KANT i game.js: så langt ned i bildet ligger diskkanten


def raa(navn):
    return Image.open(RAW / f"{navn}_{VALGT[navn]}.png").convert("RGB")


def klipp(img, toleranse=26):
    """Fjerner den hvite bakgrunnen ved å fylle fra kantene. Hvitt inne i motivet blir stående."""
    merke = (255, 0, 255)
    m = img.copy()
    w, h = m.size
    for x in range(0, w, 16):
        for y in (0, h - 1):
            if m.getpixel((x, y)) != merke:
                ImageDraw.floodfill(m, (x, y), merke, thresh=toleranse)
    for y in range(0, h, 16):
        for x in (0, w - 1):
            if m.getpixel((x, y)) != merke:
                ImageDraw.floodfill(m, (x, y), merke, thresh=toleranse)
    a = np.array(m)
    alfa = np.where((a[..., 0] == 255) & (a[..., 1] == 0) & (a[..., 2] == 255), 0, 255).astype(np.uint8)
    # Krymp kanten én piksel og gjør den myk, så det ikke blir en hvit rand
    alfa = Image.fromarray(alfa).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.GaussianBlur(0.8))
    ut = img.convert("RGBA")
    ut.putalpha(alfa)
    return ut


def lagre(img, sti):
    """Lagrer med 256 farger. Det gir mye mindre filer, og det synes ikke på malte bilder."""
    img.quantize(256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.FLOYDSTEINBERG).save(sti, optimize=True)


def boks(maske):
    ys, xs = np.where(maske)
    return int(xs.min()), int(ys.min()), int(xs.max()) + 1, int(ys.max()) + 1


def rund(stil):
    img = klipp(raa(f"rund_{stil}"))
    img = img.crop(img.getbbox())
    side = max(img.size) + 20
    rute = Image.new("RGBA", (side, side), (0, 0, 0, 0))
    rute.paste(img, ((side - img.width) // 2, (side - img.height) // 2))
    a = np.array(rute).astype(int)
    r, g, b, alfa = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    # Skiva er lys krem: lys, lite farge, og midt i bildet
    krem = (alfa > 200) & (r > 215) & (g > 200) & (b > 160) & (r - b < 70)
    ys, xs = np.where(krem)
    cx, cy = xs.mean(), ys.mean()
    # Radien: hvor langt kremfargen rekker ut fra midten i mange retninger (medianen tåler flekker)
    rekk = []
    for v in np.linspace(0, 2 * np.pi, 72, endpoint=False):
        d = 0
        while True:
            x, y = int(cx + np.cos(v) * (d + 1)), int(cy + np.sin(v) * (d + 1))
            if not (0 <= x < side and 0 <= y < side) or not krem[y, x]:
                break
            d += 1
        rekk.append(d)
    rad = float(np.median(rekk))
    k = 1000 / side
    lagre(rute.resize((640, 640), Image.LANCZOS), ASSETS / f"rund_{stil}.png")
    return {"bilde": f"assets/rund_{stil}.png", "cx": round(cx * k), "cy": round(cy * k), "r": round(rad * k)}


def digital(stil):
    img = klipp(raa(f"digital_{stil}"))
    img = img.crop(img.getbbox())
    k = 640 / img.width
    img = img.resize((640, round(img.height * k)), Image.LANCZOS)
    a = np.array(img).astype(int)
    r, g, b, alfa = a[..., 0], a[..., 1], a[..., 2], a[..., 3]
    skjerm = (alfa > 200) & (r < 45) & (g < 50) & (b < 110) & (b > r)
    # Bruk radene og kolonnene der skjermen dekker det meste, så avrundede hjørner ikke teller med
    kol, rad = skjerm.sum(axis=0), skjerm.sum(axis=1)
    xs, ys = np.where(kol > kol.max() * 0.8)[0], np.where(rad > rad.max() * 0.8)[0]
    x0, x1, y0, y1 = int(xs.min()), int(xs.max()), int(ys.min()), int(ys.max())
    lagre(img, ASSETS / f"digital_{stil}.png")
    return {"bilde": f"assets/digital_{stil}.png", "w": img.width, "h": img.height, "skjerm": [x0, y0, x1 - x0, y1 - y0]}


def vindu():
    img = raa("vindu")
    a = np.array(img).astype(int)
    gronn = (a[..., 1] > 150) & (a[..., 1] - a[..., 0] > 60) & (a[..., 1] - a[..., 2] > 60)
    # Utvid det grønne litt, så det ikke blir en grønn kant rundt rutene
    gronn = np.array(Image.fromarray((gronn * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(5))) > 0
    ut = klipp(img)
    alfa = np.array(ut.getchannel("A"))
    alfa[gronn] = 0
    ut.putalpha(Image.fromarray(alfa).filter(ImageFilter.GaussianBlur(0.7)))
    kant = ut.getbbox()
    x0, y0, x1, y1 = boks(gronn)
    ut = ut.crop(kant)
    w, h = ut.size
    # Himmelen legges bak rutene, med litt ekstra rundt så den går inn under rammen
    m = 6
    rute = [100 * (x0 - kant[0] - m) / w, 100 * (y0 - kant[1] - m) / h, 100 * (x1 - x0 + 2 * m) / w, 100 * (y1 - y0 + 2 * m) / h]
    ut.resize((300, round(300 * h / w)), Image.LANCZOS).save(ASSETS / "vindu.png", optimize=True)
    return {"rute": [round(v, 1) for v in rute]}


def bakgrunn():
    """Rommet øverst og diskplata under. Plata strekkes mer og mer nedover, så det ser ut som den kommer mot oss."""
    W, H = 960, 1680
    kant = round(H * BG_KANT)
    ut = Image.new("RGB", (W, H))
    rom = raa("bg_utsyn")
    tak = round(kant * TAK)
    ut.paste(rom.crop((0, 0, rom.width, ROM_BUNN)).resize((W, kant - tak), Image.LANCZOS), (0, tak))
    # Taket: den øverste raden i bildet strekkes opp, og blir litt mørkere mot toppen
    a = np.array(ut).astype(float)
    a[:tak] = a[tak + 2] * np.linspace(0.8, 1, tak)[:, None, None]
    ut = Image.fromarray(a.astype(np.uint8))
    ut.paste(ut.crop((0, 0, W, tak)).filter(ImageFilter.GaussianBlur(45)), (0, 0))
    # Først rombildets egen diskkant, så den store plata
    egen = rom.crop((0, ROM_BUNN, rom.width, EGEN_DISK))
    egen = egen.resize((W, round(egen.height * W / rom.width * 1.3)), Image.LANCZOS)
    ut.paste(egen, (0, kant))
    disk = raa("bg_disk")
    plate = np.array(disk.crop((0, BG_DISK[0], disk.width, BG_DISK[1])).resize((W, 4 * (BG_DISK[1] - BG_DISK[0])), Image.BICUBIC))
    y0 = kant + egen.height
    n, ph = H - y0, plate.shape[0]
    u = np.linspace(0, 1, n)
    stor = Image.fromarray(plate[((1 - (1 - u) ** 1.1) * (ph - 1)).astype(int)])
    ton = 50
    maske = Image.new("L", (W, n + ton), 255)
    for i in range(ton):
        ImageDraw.Draw(maske).line([(0, i), (W, i)], fill=round(255 * i / ton))
    hel = Image.new("RGB", (W, n + ton)); hel.paste(stor.resize((W, n + ton)), (0, 0))
    ut.paste(hel, (0, y0 - ton), maske)
    ut.save(ASSETS / "bg_verksted.jpg", quality=84, optimize=True, progressive=True)


def main():
    ASSETS.mkdir(parents=True, exist_ok=True)
    bakgrunn()
    klare = [s for s in NAVN if f"rund_{s}" in VALGT and f"digital_{s}" in VALGT]
    stiler = {s: {"navn": NAVN[s], "pris": PRIS[s], "rund": rund(s), "digital": digital(s)} for s in klare}
    js = ("/* Laget av verktoy/klokke_assets.py. Målene sier hvor skiva og skjermen ligger i hvert bilde. */\n"
          f"window.KLOKKE_STILER = {json.dumps(stiler, ensure_ascii=False, indent=2)};\n"
          f"window.KLOKKE_VINDU = {json.dumps(vindu())};\n")
    (UT / "stiler.js").write_text(js, encoding="utf-8")
    print(js)


if __name__ == "__main__":
    main()
