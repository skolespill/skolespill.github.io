"""Lager 2D-bilder til Jelly-hopp med lokal ComfyUI (Qwen-Image 2512).

Kjør med ComfyUIs egen Python mens ComfyUI kjører på 127.0.0.1:8188:
  python gen_assets.py [navn ...] [--count 2]
Bildene havner i verktoy/raw/<navn>_<seed>.png (ikke i git). Velg beste og klipp ut med cutout_rgba.py.
Kun standardbiblioteket.
"""
import argparse
import json
import random
import time
import urllib.parse
import urllib.request
from pathlib import Path

SERVER = "http://127.0.0.1:8188"
RAW = Path(__file__).resolve().parent / "raw"

STYLE = ("cute kawaii 2D mobile game asset for young children, sticker style, soft thick dark-brown outline, "
         "smooth cel shading, glossy highlights, bright pastel candy colors, centered, single object, "
         "plain flat pure white background, no shadow on the ground")
NEG = ("text, letters, numbers, watermark, logo, signature, frame, border, multiple objects, cropped, cut off, "
       "photo, realistic, 3d render, scary, dark, blurry, lowres, noisy background, gradient background, scenery")

ASSETS = {
    "hero": ("a tiny round strawberry jelly blob character, translucent pink gummy jelly body with shine, "
             "big sparkling happy eyes, rosy cheeks, small smile, two tiny stubby feet, jumping pose, front view", 1024, 1024),
    "hero_happy": ("a tiny round strawberry jelly blob character, translucent pink gummy jelly body with shine, "
                   "eyes closed in joy like ^ ^, wide open smiling mouth, arms up cheering, front view", 1024, 1024),
    "cake": ("a long wide horizontal slice of layered strawberry sponge cake seen from the side, thick white cream "
             "frosting on top with dripping edges and little strawberries, flat top surface, very wide and short shape",
             1472, 640),
    "muffin": ("a chocolate chip muffin seen from the side with a round blueberry top and paper cup, "
               "short wide shape", 1024, 1024),
    "cotton": ("a fluffy pink and light blue cotton candy cloud, soft puffy, wide horizontal flat cloud shape, "
               "no stick", 1472, 640),
    "spring": ("a bouncy green jelly mushroom trampoline with a candy cane stem, springy, side view", 1024, 1024),
    "star": ("a shiny golden star with a cute smiling face and big eyes, sparkles around it, glowing", 1024, 1024),
    "candy": ("a single wrapped round candy sweet with a twisted wrapper, rainbow swirl", 1024, 1024),
    "heart": ("a single shiny red gummy candy heart", 1024, 1024),
    "rocket": ("a cute small cartoon rocket made of candy, pink and mint stripes, flame at bottom, "
               "pointing straight up", 1024, 1024),
    "bg": ("vertical background for a candy land jumping game: soft pastel pink and lavender sky with fluffy "
           "clouds, distant hills made of ice cream and lollipop trees at the very bottom, dreamy, gentle, "
           "no characters, no objects in the middle, lots of empty sky", 768, 1344),
}


def workflow(prompt, negative, seed, width, height, steps=30, cfg=4.0):
    return {
        "unet": {"class_type": "UNETLoader", "inputs": {
            "unet_name": "qwen_image_2512_fp8_e4m3fn.safetensors", "weight_dtype": "default"}},
        "clip": {"class_type": "CLIPLoader", "inputs": {
            "clip_name": "qwen_2.5_vl_7b_fp8_scaled.safetensors", "type": "qwen_image", "device": "default"}},
        "vae": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_vae.safetensors"}},
        "shift": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["unet", 0], "shift": 3.1}},
        "pos": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["clip", 0], "text": prompt}},
        "neg": {"class_type": "CLIPTextEncode", "inputs": {"clip": ["clip", 0], "text": negative}},
        "latent": {"class_type": "EmptySD3LatentImage", "inputs": {"width": width, "height": height, "batch_size": 1}},
        "sample": {"class_type": "KSampler", "inputs": {
            "model": ["shift", 0], "positive": ["pos", 0], "negative": ["neg", 0], "latent_image": ["latent", 0],
            "seed": seed, "steps": steps, "cfg": cfg, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}},
        "decode": {"class_type": "VAEDecode", "inputs": {"samples": ["sample", 0], "vae": ["vae", 0]}},
        "save": {"class_type": "SaveImage", "inputs": {"images": ["decode", 0], "filename_prefix": "jellyhopp"}},
    }


def post(path, body):
    req = urllib.request.Request(SERVER + path, data=json.dumps(body).encode(),
                                 headers={"Content-Type": "application/json"})
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read())


def get(path):
    with urllib.request.urlopen(SERVER + path) as r:
        return r.read()


def run_one(wf, timeout=900):
    pid = post("/prompt", {"prompt": wf})["prompt_id"]
    t0 = time.time()
    while time.time() - t0 < timeout:
        hist = json.loads(get(f"/history/{pid}"))
        if pid in hist:
            entry = hist[pid]
            if entry.get("status", {}).get("status_str") == "error":
                raise RuntimeError(json.dumps(entry["status"], indent=2))
            return [get("/view?" + urllib.parse.urlencode(i)) for i in entry["outputs"]["save"]["images"]]
        time.sleep(1)
    raise TimeoutError(pid)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("names", nargs="*", default=list(ASSETS))
    ap.add_argument("--count", type=int, default=2)
    args = ap.parse_args()
    RAW.mkdir(parents=True, exist_ok=True)
    jobs = [(n, i) for n in args.names for i in range(args.count)]
    for k, (name, i) in enumerate(jobs, 1):
        subject, w, h = ASSETS[name]
        prompt = subject if name == "bg" else f"{subject}. {STYLE}"
        neg = NEG.replace("scenery", "") if name == "bg" else NEG
        seed = random.randint(0, 2**31)
        t0 = time.time()
        img = run_one(workflow(prompt, neg, seed, w, h))[0]
        out = RAW / f"{name}_{seed}.png"
        out.write_bytes(img)
        print(f"[{k}/{len(jobs)} {100*k//len(jobs)}%] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
