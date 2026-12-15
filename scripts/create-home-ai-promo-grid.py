from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design")
OUTPUT = ROOT / "promo/home-ai-individual-business.png"
ROWS = [
    (
        "Pribadi",
        "Ninutt · satu rekening · saldo Rp10.000.000",
        ROOT / "screens/phase-05/home-ninutt-demo-390.png",
        "Home",
        ROOT / "screens/phase-11/assistant-ninutt-model-picker-390.png",
        "Flowt AI · pilih model",
    ),
    (
        "Bisnis",
        "Kanca Karya · data demo",
        ROOT / "biz3/routes/home-demo-390.png",
        "Home",
        ROOT / "biz3/routes/ai-demo-en-390.png",
        "Flowt AI · pratinjau dengan persetujuan",
    ),
]

PAGE_W = 1440
OUTER, GAP = 72, 72
COL_W = (PAGE_W - OUTER * 2 - GAP) // 2
IMAGE_W = 430
FONT_PATH = "C:/Windows/Fonts/arial.ttf"
FONT_SMALL = ImageFont.truetype(FONT_PATH, 18)
FONT_LABEL = ImageFont.truetype(FONT_PATH, 23)
FONT_TITLE = ImageFont.truetype(FONT_PATH, 54)

prepared = []
for title, subtitle, home_path, home_label, ai_path, ai_label in ROWS:
    cells = []
    for label, path in ((home_label, home_path), (ai_label, ai_path)):
        if not path.exists():
            raise SystemExit(f"Missing screenshot: {path}")
        with Image.open(path) as opened:
            image = opened.convert("RGB")
            width = IMAGE_W
            height = round(image.height * width / image.width)
            image = image.resize((width, height), Image.Resampling.LANCZOS)
            cells.append((label, image))
    prepared.append((title, subtitle, cells, max(image.height for _, image in cells)))

HEADER_H = 170
ROW_HEAD = 100
ROW_GAP = 100
PAGE_H = HEADER_H + sum(ROW_HEAD + height + ROW_GAP for _, _, _, height in prepared) + OUTER
canvas = Image.new("RGB", (PAGE_W, PAGE_H), "#f5f7f5")
draw = ImageDraw.Draw(canvas)
draw.text((OUTER, 44), "FLOWT  /  PRIBADI + BISNIS", fill="#14553d", font=FONT_SMALL)
draw.text((OUTER, 74), "Home & Flowt AI", fill="#17392d", font=FONT_TITLE)

y = HEADER_H
for title, subtitle, cells, row_height in prepared:
    draw.line((OUTER, y, PAGE_W - OUTER, y), fill="#cbd6cf", width=2)
    draw.text((OUTER, y + 24), title, fill="#14553d", font=FONT_LABEL)
    draw.text((OUTER + 210, y + 27), subtitle, fill="#53645a", font=FONT_SMALL)
    y += ROW_HEAD
    for col, (label, image) in enumerate(cells):
        x = OUTER + col * (COL_W + GAP)
        draw.text((x, y), label, fill="#17392d", font=FONT_LABEL)
        canvas.paste(image, (x, y + 38))
    y += row_height + ROW_GAP

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.crop((0, 0, PAGE_W, y - ROW_GAP + OUTER)).save(OUTPUT, optimize=True)
print(f"Created {OUTPUT}: {PAGE_W}x{y - ROW_GAP + OUTER}")
