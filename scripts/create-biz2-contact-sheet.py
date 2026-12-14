from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design/biz2/verification-final/matrix")
OUTPUT = Path("docs/design/biz2/business-screens-contact-sheet.png")
WIDTHS = (360, 390, 768, 1280)
LOCALES = ("id", "en")
CELL_W, CELL_H = 184, 276
HEADER_H, ROW_H, GAP = 48, 292, 10
COLS = len(WIDTHS) * len(LOCALES)
routes = sorted({re.sub(r"-(360|390|768|1280)\.png$", "", p.name) for p in (ROOT / "id").glob("*.png")})

font = ImageFont.load_default()
canvas = Image.new("RGB", (COLS * (CELL_W + GAP) + GAP, HEADER_H + len(routes) * (ROW_H + GAP) + GAP), "#f4f6f3")
draw = ImageDraw.Draw(canvas)

for locale_index, locale in enumerate(LOCALES):
    start_col = locale_index * len(WIDTHS)
    left = GAP + start_col * (CELL_W + GAP)
    draw.text((left, 12), "INDONESIAN" if locale == "id" else "ENGLISH", fill="#173a2c", font=font)
    for width_index, width in enumerate(WIDTHS):
        col = start_col + width_index
        x = GAP + col * (CELL_W + GAP)
        draw.text((x, 30), str(width), fill="#53665b", font=font)

for row, route in enumerate(routes):
    top = HEADER_H + GAP + row * (ROW_H + GAP)
    draw.text((GAP, top), route, fill="#173a2c", font=font)
    for locale_index, locale in enumerate(LOCALES):
        for width_index, width in enumerate(WIDTHS):
            col = locale_index * len(WIDTHS) + width_index
            x = GAP + col * (CELL_W + GAP)
            y = top + 18
            path = ROOT / locale / f"{route}-{width}.png"
            draw.rounded_rectangle((x, y, x + CELL_W, y + CELL_H), radius=5, fill="white", outline="#cbd5ce")
            if not path.exists():
                draw.text((x + 8, y + 10), "MISSING", fill="#a23a32", font=font)
                continue
            with Image.open(path) as source:
                source = source.convert("RGB")
                source.thumbnail((CELL_W - 10, CELL_H - 10))
                px = x + (CELL_W - source.width) // 2
                py = y + (CELL_H - source.height) // 2
                canvas.paste(source, (px, py))

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUTPUT, optimize=True)
print(f"Created {OUTPUT}: {len(routes)} routes, {len(routes) * COLS} business screenshots, {canvas.width}x{canvas.height}px")
