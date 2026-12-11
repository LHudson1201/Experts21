"""Draws the app icons in public/icons/ (run once: python3 scripts/make-icons.py). Needs Pillow."""
from pathlib import Path
from PIL import Image, ImageDraw

OUT = Path(__file__).resolve().parent.parent / "public" / "icons"
GREEN, CREAM, ORANGE, DARK = (46, 125, 50), (255, 248, 231), (255, 152, 0), (27, 94, 32)

def draw(size, pad_ratio=0.0, rounded=True):
    s = size * 4  # draw large, then shrink for smooth edges
    img = Image.new("RGBA", (s, s), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    if rounded:
        d.rounded_rectangle([0, 0, s - 1, s - 1], radius=int(s * 0.22), fill=GREEN)
    else:
        d.rectangle([0, 0, s, s], fill=GREEN)
    inner = s * (1 - 2 * pad_ratio)
    o = s * pad_ratio
    def P(x, y):
        return (o + x * inner, o + y * inner)
    # plate
    d.ellipse([*P(0.17, 0.2), *P(0.83, 0.86)], fill=CREAM)
    d.ellipse([*P(0.27, 0.3), *P(0.73, 0.76)], outline=(230, 220, 195), width=max(2, int(inner * 0.015)))
    # fork and knife
    d.rounded_rectangle([*P(0.07, 0.22), *P(0.11, 0.84)], radius=int(inner * 0.02), fill=CREAM)
    d.rounded_rectangle([*P(0.89, 0.22), *P(0.93, 0.84)], radius=int(inner * 0.02), fill=CREAM)
    # price tag with a $ shape (two arcs and a bar) on the plate
    d.rounded_rectangle([*P(0.36, 0.38), *P(0.64, 0.68)], radius=int(inner * 0.05), fill=ORANGE)
    d.ellipse([*P(0.47, 0.41), *P(0.53, 0.46)], fill=CREAM)
    w = max(3, int(inner * 0.035))
    d.arc([*P(0.43, 0.47), *P(0.57, 0.565)], 90, 360, fill=DARK, width=w)
    d.arc([*P(0.43, 0.545), *P(0.57, 0.64)], 270, 180, fill=DARK, width=w)
    d.line([P(0.5, 0.45), P(0.5, 0.66)], fill=DARK, width=w)
    return img.resize((size, size), Image.LANCZOS)

OUT.mkdir(parents=True, exist_ok=True)
draw(192).save(OUT / "icon-192.png")
draw(512).save(OUT / "icon-512.png")
draw(512, pad_ratio=0.1, rounded=False).save(OUT / "icon-maskable-512.png")
draw(180, rounded=False).convert("RGB").save(OUT / "apple-touch-icon.png")
draw(64).save(OUT / "favicon-64.png")
print("icons written to", OUT)
