#!/usr/bin/env python3
"""Generate Celestial K-Oracle PNG assets (store icon, feature graphic, legacy mipmaps).

Usage: python3 tools/make_assets.py   (run from the app root)
Requires Pillow. Outputs:
  store-assets/icon_512.png
  store-assets/feature_1024x500.png
  app/src/main/res/mipmap-{mdpi,hdpi,xhdpi,xxhdpi,xxxhdpi}/ic_launcher.png
"""
import math
import pathlib
import random

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = pathlib.Path(__file__).resolve().parent.parent
STORE = ROOT / "store-assets"
RES = ROOT / "app" / "src" / "main" / "res"

SERIF_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSerif-Bold.ttf"
SERIF = "/usr/share/fonts/truetype/liberation/LiberationSerif-Regular.ttf"
SANS = "/usr/share/fonts/truetype/liberation/LiberationSans-Regular.ttf"
SANS_BOLD = "/usr/share/fonts/truetype/liberation/LiberationSans-Bold.ttf"

VOID = (7, 6, 15)
INDIGO = (13, 11, 34)
VELVET = (23, 19, 56)
GLOW = (42, 33, 96)
GOLD = (212, 175, 106)
GOLD_L = (242, 221, 176)
GOLD_HI = (246, 230, 191)
GOLD_D = (156, 122, 55)
TEXT = (239, 233, 247)
MUTED = (167, 161, 196)


def lerp(a, b, t):
    return tuple(int(round(a[i] + (b[i] - a[i]) * t)) for i in range(3))


def radial_bg(size, center=(0.5, 0.18), glow=GLOW, mid=VELVET, edge=VOID, radius=0.95):
    """Smooth radial gradient background (indigo glow at top, near-black edges)."""
    w, h = size
    # build at low resolution and upscale for speed + smoothness
    small = (max(2, w // 4), max(2, h // 4))
    img = Image.new("RGB", small)
    px = img.load()
    sw, sh = small
    cx, cy = center[0] * sw, center[1] * sh
    maxd = math.hypot(max(cx, sw - cx), max(cy, sh - cy)) * radius
    for y in range(sh):
        for x in range(sw):
            d = math.hypot(x - cx, y - cy) / maxd
            if d < 0.38:
                c = lerp(glow, mid, d / 0.38)
            else:
                c = lerp(mid, edge, min(1.0, (d - 0.38) / 0.62))
            px[x, y] = c
    return img.resize((w, h), Image.LANCZOS).convert("RGBA")


def add_stars(img, n=70, seed=7, max_r=2.2, area=None):
    rnd = random.Random(seed)
    layer = Image.new("RGBA", img.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    w, h = img.size
    x0, y0, x1, y1 = area or (0, 0, w, h)
    for _ in range(n):
        x = rnd.uniform(x0, x1)
        y = rnd.uniform(y0, y1)
        r = rnd.choice([max_r * 0.45, max_r * 0.6, max_r, max_r * 1.3]) * rnd.uniform(0.6, 1.0)
        a = int(rnd.uniform(45, 190))
        d.ellipse([x - r, y - r, x + r, y + r], fill=GOLD_HI + (a,))
    glow = layer.filter(ImageFilter.GaussianBlur(1.4))
    img.alpha_composite(glow)
    img.alpha_composite(layer)
    return img


def crescent(size, cx, cy, r, thick_shift=(0.42, -0.26), col_a=GOLD_HI, col_b=GOLD):
    """Gold crescent on a transparent layer: disc minus an offset disc."""
    w, h = size
    layer = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    # gradient gold disc
    disc = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    dp = disc.load()
    for y in range(max(0, int(cy - r - 2)), min(h, int(cy + r + 2))):
        for x in range(max(0, int(cx - r - 2)), min(w, int(cx + r + 2))):
            if (x - cx) ** 2 + (y - cy) ** 2 <= r * r:
                t = ((x - cx) / r * 0.45 + (y - cy) / r * 0.45) + 0.5
                t = min(1.0, max(0.0, t))
                dp[x, y] = lerp(col_a, col_b, t) + (255,)
    # punch out offset disc
    ox = cx + r * thick_shift[0]
    oy = cy + r * thick_shift[1]
    px = disc.load()
    for y in range(max(0, int(oy - r - 2)), min(h, int(oy + r + 2))):
        for x in range(max(0, int(ox - r - 2)), min(w, int(ox + r + 2))):
            if (x - ox) ** 2 + (y - oy) ** 2 <= r * r:
                px[x, y] = (0, 0, 0, 0)
    layer.alpha_composite(disc)
    return layer


def sparkle(draw, cx, cy, r, fill, points=4, inner=0.26, rot=0.0):
    pts = []
    for i in range(points * 2):
        ang = rot + i * math.pi / points
        rad = r if i % 2 == 0 else r * inner
        pts.append((cx + rad * math.sin(ang), cy - rad * math.cos(ang)))
    draw.polygon(pts, fill=fill)


def rounded_mask(size, radius):
    m = Image.new("L", size, 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, size[0] - 1, size[1] - 1], radius=radius, fill=255)
    return m


def icon_image(S=512, rounded=False):
    img = radial_bg((S, S), center=(0.5, 0.22), glow=(52, 40, 112), mid=(21, 17, 52), edge=VOID)
    img = add_stars(img, n=42, seed=11, max_r=S * 0.0055)
    img.alpha_composite(crescent((S, S), S * 0.48, S * 0.5, S * 0.205, (0.42, -0.26)))
    # sparkle
    sp = Image.new("RGBA", (S, S), (0, 0, 0, 0))
    sparkle(ImageDraw.Draw(sp), S * 0.665, S * 0.635, S * 0.095, GOLD_L + (255,))
    glow = sp.filter(ImageFilter.GaussianBlur(S * 0.012))
    img.alpha_composite(glow)
    img.alpha_composite(sp)
    d = ImageDraw.Draw(img)
    for (x, y, r) in [(0.36, 0.27, 0.012), (0.73, 0.36, 0.009), (0.31, 0.66, 0.008)]:
        d.ellipse([S * (x - r), S * (y - r), S * (x + r), S * (y + r)], fill=GOLD_HI + (230,))
    if rounded:
        out = Image.new("RGBA", (S, S), (0, 0, 0, 0))
        out.paste(img, (0, 0), rounded_mask((S, S), int(S * 0.22)))
        return out
    return img.convert("RGB")


def card_back(w, h, radius=18):
    """A small tarot card back (gold border, little star) as RGBA."""
    c = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    d = ImageDraw.Draw(c)
    d.rounded_rectangle([0, 0, w - 1, h - 1], radius=radius, fill=(26, 20, 62, 255), outline=(212, 175, 106, 150), width=max(2, w // 45))
    d.rounded_rectangle([w * 0.07, h * 0.05, w * 0.93, h * 0.95], radius=int(radius * 0.6), outline=(212, 175, 106, 90), width=max(1, w // 80))
    sparkle(d, w * 0.5, h * 0.42, w * 0.2, GOLD_L + (230,))
    d.arc([w * 0.24, h * 0.25, w * 0.76, h * 0.62], 200, 340, fill=GOLD + (180,), width=max(2, w // 60))
    d.line([(w * 0.2, h * 0.72), (w * 0.8, h * 0.72)], fill=GOLD + (120,), width=max(1, w // 90))
    d.line([(w * 0.3, h * 0.79), (w * 0.7, h * 0.79)], fill=GOLD + (90,), width=max(1, w // 90))
    return c


def feature_image():
    W, H = 1024, 500
    img = radial_bg((W, H), center=(0.78, 0.3), glow=(56, 42, 120), mid=(18, 15, 46), edge=VOID)
    img = add_stars(img, n=95, seed=23, max_r=2.4)
    # soft moon halo right
    halo = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    ImageDraw.Draw(halo).ellipse([640, 40, 990, 390], fill=(126, 100, 200, 34))
    img.alpha_composite(halo.filter(ImageFilter.GaussianBlur(38)))

    # fanned cards on the right
    cw, ch = 132, 212
    for ang, dx, dy in [(-16, -108, 44), (10, 46, 26), (-4, -30, 12)]:
        card = card_back(cw, ch).rotate(ang, expand=True, resample=Image.BICUBIC)
        img.alpha_composite(card, (int(760 + dx - card.width / 2 + cw / 2), int(210 + dy - card.height / 2 + ch / 2)))
    # crescent above the fan
    img.alpha_composite(crescent((W, H), 806, 128, 52, (0.42, -0.26)))
    sp = Image.new("RGBA", (W, H), (0, 0, 0, 0))
    sparkle(ImageDraw.Draw(sp), 866, 168, 22, GOLD_L + (255,))
    img.alpha_composite(sp.filter(ImageFilter.GaussianBlur(1.2)))
    img.alpha_composite(sp)

    d = ImageDraw.Draw(img)
    f_eyebrow = ImageFont.truetype(SANS_BOLD, 17)
    f_title = ImageFont.truetype(SERIF_BOLD, 76)
    f_sub = ImageFont.truetype(SANS, 23)
    f_chip = ImageFont.truetype(SANS, 17)
    f_chip_b = ImageFont.truetype(SANS_BOLD, 17)

    def spaced(text, xy, font, fill, spacing=3):
        x, y = xy
        for ch in text:
            d.text((x, y), ch, font=font, fill=fill)
            x += d.textlength(ch, font=font) + spacing

    spaced("TAROT  ·  KOREAN FOUR PILLARS", (62, 76), f_eyebrow, GOLD, 3.2)
    d.text((58, 110), "Celestial", font=f_title, fill=GOLD_HI)
    d.text((58, 188), "K-Oracle", font=f_title, fill=GOLD)
    d.text((62, 286), "Draw today's tarot card or a three-card spread,", font=f_sub, fill=TEXT)
    d.text((62, 318), "and read your Korean Saju chart — fully offline.", font=f_sub, fill=MUTED)

    chips = ["22 Major Arcana", "Upright & Reversed", "6 Languages", "Works Offline"]
    x = 62
    for i, label in enumerate(chips):
        font = f_chip_b if i == 3 else f_chip
        tw = d.textlength(label, font=font)
        w = tw + 30
        d.rounded_rectangle([x, 388, x + w, 424], radius=18, fill=(212, 175, 106, 22), outline=(212, 175, 106, 120), width=1)
        d.text((x + 15, 396), label, font=font, fill=GOLD_L if i == 3 else TEXT)
        x += w + 10

    img.convert("RGB").save(STORE / "feature_1024x500.png", "PNG")


def main():
    STORE.mkdir(parents=True, exist_ok=True)
    icon_image(512).save(STORE / "icon_512.png", "PNG")
    feature_image()
    sizes = {"mdpi": 48, "hdpi": 72, "xhdpi": 96, "xxhdpi": 144, "xxxhdpi": 192}
    for name, px in sizes.items():
        folder = RES / f"mipmap-{name}"
        folder.mkdir(parents=True, exist_ok=True)
        icon_image(px * 4, rounded=True).resize((px, px), Image.LANCZOS).save(folder / "ic_launcher.png", "PNG")
    print("assets written:",
          (STORE / "icon_512.png"), (STORE / "feature_1024x500.png"), "and", len(sizes), "mipmap sets")


if __name__ == "__main__":
    main()
