"""Lager 2D-bilder til Sukkerkick med lokal ComfyUI (Qwen-Image 2512).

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
# Til de tøffe figurene: kule og litt farlige, men fortsatt tegneserie for barn.
COOL_STYLE = ("tough chibi 2D mobile game character for kids, chibi proportions with a big head and small round "
              "body, cool and confident attitude, sticker style, soft thick dark-brown outline, smooth cel shading, "
              "glossy highlights, bold bright colors, centered, single character, plain flat pure white background, "
              "no shadow on the ground")
COOL = {"fig_dino", "fig_drage", "fig_robot"}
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
    # Verdenene over kakeland. Balanserte farger: blått, grønt, oransje og lilla, ikke bare rosa.
    "bg_sky": ("vertical background for a cartoon jumping game, high up in a bright clear blue daytime sky, "
               "big fluffy white clouds, small hot air balloons shaped like candy and a few floating lollipops "
               "far away near the edges, cheerful, turquoise and sky blue colors, open empty middle, "
               "children's book illustration, soft painted style", 768, 1344),
    "bg_sunset": ("vertical background for a cartoon jumping game, very high in the sky at golden hour, warm "
                  "orange and teal gradient sky, a big rainbow arc, floating gummy bear shaped clouds and "
                  "small candy islands far away at the edges, open empty middle, children's book illustration, "
                  "soft painted style", 768, 1344),
    "bg_space": ("vertical background for a cartoon jumping game in friendly outer space made of sweets, deep "
                 "blue and purple, a planet shaped like a donut with sprinkles, a planet like a swirl candy, "
                 "twinkling stars, a few small comets, bright and friendly not scary, open empty middle, "
                 "children's book illustration, soft painted style", 768, 1344),
    "donut": ("a wide donut seen from the side and a bit from above, blue icing with colorful sprinkles",
              1024, 1024),
    "chocolate": ("a long horizontal chocolate bar with square pieces, wrapped in shiny green and gold foil "
                  "at one end, side view, very wide and short shape", 1472, 640),
    "macaron": ("a big mint green macaron cookie with cream filling, side view, wide shape", 1024, 1024),
    "gummy": ("a single cute green gummy bear candy standing, translucent and shiny", 1024, 1024),
    # Dyr og venner i butikken. Hele kroppen, står og ser mot høyre (spillet speiler dem).
    "fig_strekmann": ("a cute chibi stick figure kid character with a round white head, big sparkling eyes, rosy cheeks, "
                      "happy smile, wearing a red baseball cap, simple thick dark stick arms and legs, waving, "
                      "full body standing, three-quarter view facing right", 1024, 1024),
    "fig_kanin": ("a cute chibi white bunny rabbit with long upright ears with pink insides, big sparkling eyes, rosy "
                  "cheeks, fluffy round tail, full body standing on hind legs, three-quarter view facing right",
                  1024, 1024),
    "fig_katt": ("a cute chibi orange tabby kitten with stripes, big sparkling eyes, rosy cheeks, curled tail, "
                 "full body standing on all four paws, side view facing right", 1024, 1024),
    "fig_hund": ("a cute chibi small brown toy poodle puppy with curly fluffy fur, big sparkling eyes, rosy cheeks, "
                 "tiny pink tongue, full body standing on all four paws, side view facing right", 1024, 1024),
    "fig_hest": ("a cute chibi brown pony horse with a dark brown mane and tail, big sparkling eyes, rosy cheeks, "
                 "full body standing on all four hooves, side view facing right", 1024, 1024),
    "fig_enhjorning": ("a cute chibi white unicorn with a golden spiral horn and a pastel rainbow mane and tail, big "
                       "sparkling eyes, rosy cheeks, full body standing on all four hooves, side view facing right",
                       1024, 1024),
    # Tøffere figurer, så butikken har noe kult for guttene også. Bruker COOL_STYLE i stedet for STYLE.
    "fig_dino": ("a tough chibi baby t-rex dinosaur, green scales with dark green stripes, sharp orange back "
                 "spikes, big eyes with a cool determined frown and angry eyebrows, a confident grin showing small "
                 "pointy teeth, tiny claws, thick tail, roaring pose, full body standing on two legs, side view "
                 "facing right", 1024, 1024),
    "fig_drage": ("a tough chibi baby dragon, dark blue scales with a purple belly, small bat wings, little black "
                  "horns, big orange eyes with a cool confident smirk and angry eyebrows, small pointy teeth, a tiny "
                  "puff of fire from its nose, spiked tail, full body standing on two legs, side view facing right",
                  1024, 1024),
    "fig_robot": ("a tough chibi battle robot, round dark grey and red armor, glowing cyan visor eyes with a cool "
                  "determined look, big mechanical fists, a lightning bolt emblem on the chest, chunky boots, "
                  "fists up in a fighting pose, full body standing, three-quarter view facing right", 1024, 1024),
    "fig_mainecoon": ("a cute chibi fluffy maine coon mix kitten with long fur, grey white and black tabby stripes, "
                      "white chest and white paws, tufted pointy ears, big bushy striped tail, big sparkling eyes, "
                      "rosy cheeks, full body standing on all four paws, side view facing right", 1024, 1024),
    "fig_husky": ("a cute chibi husky mix puppy with black and white fur: black back and black upright ears, "
                  "white face mask and white nose area, white fur around the neck and chest, white legs and paws, "
                  "curled fluffy tail, big sparkling eyes, rosy cheeks, full body standing on all four paws, "
                  "side view facing right", 1024, 1024),
}

# Redigering av et eksisterende bilde med Qwen-Image-Edit, så figuren beholder formen.
EDITS = {
    "hero_rainbow": ("hero_623737149.png",
                     "Recolor the jelly character in rainbow colors: soft horizontal rainbow bands from top to "
                     "bottom, red, orange, yellow, green, blue and purple, still translucent and glossy like "
                     "gummy jelly. Keep exactly the same character, face, eyes, pose, arms, feet, dark outline "
                     "and the plain white background."),
}


def upload(path):
    import uuid
    boundary = uuid.uuid4().hex
    data = Path(path).read_bytes()
    body = (f"--{boundary}\r\nContent-Disposition: form-data; name=\"image\"; filename=\"{Path(path).name}\"\r\n"
            f"Content-Type: image/png\r\n\r\n").encode() + data + (
        f"\r\n--{boundary}\r\nContent-Disposition: form-data; name=\"overwrite\"\r\n\r\ntrue\r\n--{boundary}--\r\n").encode()
    req = urllib.request.Request(SERVER + "/upload/image", data=body,
                                 headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    with urllib.request.urlopen(req) as r:
        return json.loads(r.read())["name"]


def edit_workflow(image_name, prompt, seed):
    """Qwen-Image-Edit-2511 med Lightning (8 steg), samme oppsett som AssetFactory/scripts/gen_views.py."""
    return {
        "unet": {"class_type": "UNETLoader", "inputs": {
            "unet_name": "qwen_image_edit_2511_fp8mixed.safetensors", "weight_dtype": "default"}},
        "lightning": {"class_type": "LoraLoaderModelOnly", "inputs": {
            "model": ["unet", 0], "lora_name": "Qwen-Image-Edit-2511-Lightning-8steps-V1.0-bf16.safetensors",
            "strength_model": 1.0}},
        "shift": {"class_type": "ModelSamplingAuraFlow", "inputs": {"model": ["lightning", 0], "shift": 3.1}},
        "norm": {"class_type": "CFGNorm", "inputs": {"model": ["shift", 0], "strength": 1.0}},
        "clip": {"class_type": "CLIPLoader", "inputs": {
            "clip_name": "qwen_2.5_vl_7b_fp8_scaled.safetensors", "type": "qwen_image", "device": "default"}},
        "vae": {"class_type": "VAELoader", "inputs": {"vae_name": "qwen_image_vae.safetensors"}},
        "load": {"class_type": "LoadImage", "inputs": {"image": image_name}},
        "scale": {"class_type": "FluxKontextImageScale", "inputs": {"image": ["load", 0]}},
        "pos": {"class_type": "TextEncodeQwenImageEditPlus", "inputs": {
            "clip": ["clip", 0], "prompt": prompt, "vae": ["vae", 0], "image1": ["scale", 0]}},
        "neg": {"class_type": "TextEncodeQwenImageEditPlus", "inputs": {
            "clip": ["clip", 0], "prompt": "", "vae": ["vae", 0], "image1": ["scale", 0]}},
        "posref": {"class_type": "FluxKontextMultiReferenceLatentMethod", "inputs": {
            "conditioning": ["pos", 0], "reference_latents_method": "index_timestep_zero"}},
        "negref": {"class_type": "FluxKontextMultiReferenceLatentMethod", "inputs": {
            "conditioning": ["neg", 0], "reference_latents_method": "index_timestep_zero"}},
        "latent": {"class_type": "VAEEncode", "inputs": {"pixels": ["scale", 0], "vae": ["vae", 0]}},
        "sample": {"class_type": "KSampler", "inputs": {
            "model": ["norm", 0], "positive": ["posref", 0], "negative": ["negref", 0], "latent_image": ["latent", 0],
            "seed": seed, "steps": 8, "cfg": 1.0, "sampler_name": "euler", "scheduler": "simple", "denoise": 1.0}},
        "decode": {"class_type": "VAEDecode", "inputs": {"samples": ["sample", 0], "vae": ["vae", 0]}},
        "save": {"class_type": "SaveImage", "inputs": {"images": ["decode", 0], "filename_prefix": "squishyjump_edit"}},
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
        "save": {"class_type": "SaveImage", "inputs": {"images": ["decode", 0], "filename_prefix": "squishyjump"}},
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
        seed = random.randint(0, 2**31)
        t0 = time.time()
        if name in EDITS:
            src, prompt = EDITS[name]
            img = run_one(edit_workflow(upload(RAW / src), prompt, seed))[0]
        else:
            subject, w, h = ASSETS[name]
            bg = name.startswith("bg")
            prompt = subject if bg else f"{subject}. {COOL_STYLE if name in COOL else STYLE}"
            neg = NEG.replace("scenery", "") if bg else NEG
            if name in COOL:
                neg = neg.replace("scary, ", "") + ", rosy cheeks, pastel, realistic proportions, gore, blood"
            img = run_one(workflow(prompt, neg, seed, w, h))[0]
        out = RAW / f"{name}_{seed}.png"
        out.write_bytes(img)
        print(f"[{k}/{len(jobs)} {100*k//len(jobs)}%] {out.name} ({time.time()-t0:.0f}s)", flush=True)


if __name__ == "__main__":
    main()
