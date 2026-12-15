from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design")
OUTPUT = ROOT / "promo/home-ai-individual-business.png"
SOURCES = [
    ("PRIBADI · NINUTT", "HOME", ROOT / "screens/phase-05/home-ninutt-demo-390.png"),
    ("PRIBADI · NINUTT", "FLOWT AI", ROOT / "screens/phase-11/assistant-ninutt-demo-390.png"),
    ("BISNIS · KANCA KARYA", "HOME", ROOT / "biz3/routes/home-demo-390.png"),
    ("BISNIS · KANCA KARYA", "FLOWT AI", ROOT / "biz3/routes/ai-demo-en-390.png"),
]

PAGE_W, PAGE_H = 1280, 1880
GAP, OUTER = 28, 42
CELL_W = (PAGE_W - OUTER * 2 - GAP) // 2
CELL_H = 850
IMAGE_BOX_W, IMAGE_BOX_H = 520, 760
FONT = ImageFont.load_default()

canvas = Image.new("RGB", (PAGE_W, PAGE_H), "#edf3ef")
draw = ImageDraw.Draw(canvas)
draw.text((OUTER, 26), "FLOWT · PERSONAL + BUSINESS", fill="#064c36", font=FONT)
draw.text((OUTER, 48), "Home and AI", fill="#18372c", font=FONT)

for index, (workspace, feature, source_path) in enumerate(SOURCES):
    if not source_path.exists():
        raise SystemExit(f"Missing screenshot: {source_path}")
    row, col = divmod(index, 2)
    left = OUTER + col * (CELL_W + GAP)
    top = 84 + row * (CELL_H + GAP)
    draw.rounded_rectangle((left, top, left + CELL_W, top + CELL_H), radius=20, fill="#ffffff")
    draw.text((left + 22, top + 18), workspace, fill="#52665d", font=FONT)
    draw.text((left + 22, top + 40), feature, fill="#064c36", font=FONT)

    with Image.open(source_path) as source:
        source = source.convert("RGB")
        source.thumbnail((IMAGE_BOX_W, IMAGE_BOX_H), Image.Resampling.LANCZOS)
        x = left + (CELL_W - source.width) // 2
        y = top + 72 + (IMAGE_BOX_H - source.height) // 2
        draw.rounded_rectangle((x - 5, y - 5, x + source.width + 5, y + source.height + 5), radius=16, fill="#e5ece8")
        canvas.paste(source, (x, y))

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUTPUT, optimize=True)
print(f"Created {OUTPUT} ({PAGE_W}x{PAGE_H})")
