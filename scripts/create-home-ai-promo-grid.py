from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design")
OUTPUT = ROOT / "promo/home-ai-individual-business.png"
ROWS = [
    (
        "Flowt for Individual",
        ROOT / "screens/phase-05/home-ninutt-demo-390.png",
        ROOT / "screens/phase-11/assistant-ninutt-model-picker-390.png",
    ),
    (
        "Flowt for Business",
        ROOT / "biz3/routes/home-demo-390.png",
        ROOT / "biz3/routes/ai-demo-en-390.png",
    ),
]

PAGE_W = 1440
OUTER, GAP = 48, 36
COL_W = (PAGE_W - OUTER * 2 - GAP) // 2
IMAGE_W = 520
FONT_PATH = "C:/Windows/Fonts/arial.ttf"
FONT_LABEL = ImageFont.truetype(FONT_PATH, 42)

prepared = []
for title, home_path, ai_path in ROWS:
    cells = []
    for path in (home_path, ai_path):
        if not path.exists():
            raise SystemExit(f"Missing screenshot: {path}")
        with Image.open(path) as opened:
            image = opened.convert("RGB")
            width = IMAGE_W
            height = round(image.height * width / image.width)
            image = image.resize((width, height), Image.Resampling.LANCZOS)
            cells.append(image)
    prepared.append((title, cells, max(image.height for image in cells)))

HEADER_H = 40
ROW_HEAD = 72
ROW_GAP = 54
PAGE_H = HEADER_H + sum(ROW_HEAD + height + ROW_GAP for _, _, height in prepared) + OUTER
canvas = Image.new("RGB", (PAGE_W, PAGE_H), "#ffffff")
draw = ImageDraw.Draw(canvas)

y = HEADER_H
for title, cells, row_height in prepared:
    draw.text((OUTER, y), title, fill="#14553d", font=FONT_LABEL)
    y += ROW_HEAD
    for col, image in enumerate(cells):
        x = OUTER + col * (COL_W + GAP)
        canvas.paste(image, (x, y))
    y += row_height + ROW_GAP

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.crop((0, 0, PAGE_W, y - ROW_GAP + OUTER)).save(OUTPUT, optimize=True)
print(f"Created {OUTPUT}: {PAGE_W}x{y - ROW_GAP + OUTER}")
