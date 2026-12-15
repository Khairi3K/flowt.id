from pathlib import Path
import re

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design/biz3/routes-matrix")
WIDTH = 390
LOCALES = ("id", "en")
CELL_W, CELL_H = 220, 420
HEADER_H, ROW_H, GAP = 42, CELL_H + 20, 8
font = ImageFont.load_default()

for state in ("running", "new", "dense"):
    state_root = ROOT if state == "running" else ROOT / state
    routes = sorted(
        {
            re.sub(r"-\d+\.png$", "", path.name)
            for path in (state_root / "id").glob(f"*-{WIDTH}.png")
        }
    )
    if not routes:
        raise SystemExit(f"No {WIDTH}px route captures found for {state}")

    canvas = Image.new(
        "RGB",
        (len(LOCALES) * (CELL_W + GAP) + GAP, HEADER_H + len(routes) * (ROW_H + GAP) + GAP),
        "#f2f5f2",
    )
    draw = ImageDraw.Draw(canvas)
    for col, locale in enumerate(LOCALES):
        x = GAP + col * (CELL_W + GAP)
        draw.text((x, 12), "INDONESIA" if locale == "id" else "ENGLISH", fill="#173a2c", font=font)

    for row, route in enumerate(routes):
        y = HEADER_H + GAP + row * (ROW_H + GAP)
        draw.text((GAP, y), route, fill="#173a2c", font=font)
        for col, locale in enumerate(LOCALES):
            x = GAP + col * (CELL_W + GAP)
            image_path = state_root / locale / f"{route}-{WIDTH}.png"
            draw.rounded_rectangle((x, y + 16, x + CELL_W, y + 16 + CELL_H), radius=8, fill="white")
            if not image_path.exists():
                draw.text((x + 8, y + 24), "MISSING", fill="#a23a32", font=font)
                continue
            with Image.open(image_path) as source:
                source = source.convert("RGB")
                source.thumbnail((CELL_W - 12, CELL_H - 12))
                px = x + (CELL_W - source.width) // 2
                py = y + 16 + (CELL_H - source.height) // 2
                canvas.paste(source, (px, py))

    output = state_root / "contact-sheet-id-en-390.png"
    canvas.save(output, optimize=True)
    print(f"Created {output}: {len(routes)} routes x 2 locales")
