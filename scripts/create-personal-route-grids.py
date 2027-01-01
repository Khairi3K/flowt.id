from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("docs/design/l2/docs/design/l2/after/matrix")
OUT = Path("docs/design/l2")
WIDTHS = (390, 768, 1280)
CELL_W, CELL_H, LABEL_H = 540, 760, 42
GAP = 14
font = ImageFont.load_default()

for locale in ("id", "en"):
    files = sorted((ROOT / "390" / locale).glob("*.png"))
    routes = [(p.stem, p) for p in files if not p.stem.startswith("biz__")]
    cols = len(WIDTHS)
    rows = len(routes)
    canvas = Image.new("RGB", (GAP + cols * (CELL_W + GAP), GAP + rows * (CELL_H + LABEL_H + GAP)), "#eef2ef")
    draw = ImageDraw.Draw(canvas)
    draw.text((GAP, 8), f"FLOWT INDIVIDUAL · {locale.upper()} · VIEWPORTS 390 / 768 / 1280 · {rows} ROUTES", fill="#123d2c", font=font)
    for row, (route, _) in enumerate(routes):
        y = GAP + row * (CELL_H + LABEL_H + GAP)
        draw.text((GAP, y), route, fill="#123d2c", font=font)
        for col, width in enumerate(WIDTHS):
            x = GAP + col * (CELL_W + GAP)
            source_path = ROOT / str(width) / locale / f"{route}.png"
            draw.rounded_rectangle((x, y + LABEL_H, x + CELL_W, y + LABEL_H + CELL_H), radius=6, fill="white", outline="#c5d0c9")
            if not source_path.exists():
                draw.text((x + 12, y + LABEL_H + 12), "CAPTURE NOT AVAILABLE", fill="#a23a32", font=font)
                continue
            with Image.open(source_path) as source:
                source = source.convert("RGB")
                source.thumbnail((CELL_W - 12, CELL_H - 12))
                px = x + (CELL_W - source.width) // 2
                py = y + LABEL_H + (CELL_H - source.height) // 2
                canvas.paste(source, (px, py))
    output = OUT / f"individual-{locale}-complete-grid.png"
    canvas.save(output, optimize=True)
    print(f"{output}: {rows} routes × 3 viewports, {canvas.width}×{canvas.height}")
