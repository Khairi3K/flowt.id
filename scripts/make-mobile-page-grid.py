from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/design/audit/after"
OUTPUT = ROOT / "docs/design/mobile-pages-grid.png"
EXCLUDE = {"_", "_dev_components", "_dev_expenses-preview", "_dev_home-preview", "_dev_transactions-preview", "_ux-audit-not-found"}
CELL_W, CELL_H = 240, 520
GAP, LABEL_H, COLS = 20, 42, 5
font = ImageFont.truetype("arial.ttf", 15)
items = []
for folder in sorted(SOURCE.iterdir()):
    image_path = folder / "390x844-demo.png"
    if folder.name in EXCLUDE or not image_path.is_file():
        continue
    image = Image.open(image_path).convert("RGB")
    image.thumbnail((CELL_W, CELL_H), Image.Resampling.LANCZOS)
    items.append((folder.name.lstrip("_"), image))
rows = (len(items) + COLS - 1) // COLS
canvas = Image.new("RGB", (GAP + COLS * (CELL_W + GAP), GAP + rows * (CELL_H + LABEL_H + GAP)), "#e8efeb")
draw = ImageDraw.Draw(canvas)
for i, (label, image) in enumerate(items):
    x = GAP + (i % COLS) * (CELL_W + GAP)
    y = GAP + (i // COLS) * (CELL_H + LABEL_H + GAP)
    draw.rounded_rectangle((x, y, x + CELL_W, y + CELL_H + LABEL_H), radius=10, fill="white")
    draw.text((x + 10, y + 10), label, font=font, fill="#17352b")
    canvas.paste(image, (x + (CELL_W - image.width) // 2, y + LABEL_H))
OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.save(OUTPUT)
print(f"{OUTPUT} — {len(items)} layar, {COLS} kolom")
