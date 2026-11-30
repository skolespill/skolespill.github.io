"""Klipper ut figuren med BiRefNet (i WSL, AssetFactorys venv) og lagrer gjennomsiktig PNG, beskåret og nedskalert.

Bruk (i WSL): python cutout_rgba.py MAKS_SIDE inn.png ut.png [inn2.png ut2.png ...]
"""
import os
import sys

os.environ.setdefault("HF_HUB_OFFLINE", "1")

import torch
from PIL import Image
from torchvision import transforms
from transformers import AutoModelForImageSegmentation

model = AutoModelForImageSegmentation.from_pretrained("/opt/assetfactory/models/BiRefNet", trust_remote_code=True)
model = model.float().cuda().eval()
prepare = transforms.Compose([
    transforms.Resize((1024, 1024)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

max_side = int(sys.argv[1])
pairs = sys.argv[2:]
for src, dst in zip(pairs[::2], pairs[1::2]):
    image = Image.open(src).convert("RGB")
    with torch.no_grad():
        mask = model(prepare(image).unsqueeze(0).cuda())[-1].sigmoid().cpu()[0, 0]
    mask = transforms.ToPILImage()(mask).resize(image.size, Image.LANCZOS)
    mask = mask.point(lambda v: 0 if v < 12 else (255 if v > 240 else v))
    rgba = image.convert("RGBA")
    rgba.putalpha(mask)
    box = mask.point(lambda v: 255 if v > 40 else 0).getbbox()
    if box:
        pad = 6
        box = (max(0, box[0] - pad), max(0, box[1] - pad), min(image.width, box[2] + pad), min(image.height, box[3] + pad))
        rgba = rgba.crop(box)
    rgba.thumbnail((max_side, max_side), Image.LANCZOS)
    rgba.save(dst, optimize=True)
    print("OK", dst, rgba.size)
