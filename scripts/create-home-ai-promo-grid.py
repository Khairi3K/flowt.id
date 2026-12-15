from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design")
OUTPUT = ROOT / "promo/home-ai-individual-business.png"
ROWS = [
    (
        "Flowt for Individual",
        ROOT / "screens/phase-05/home-ninutt-demo-en-390.png",
        ROOT / "screens/phase-11/assistant-ninutt-model-picker-en-390.png",
        ROOT / "screens/phase-08/expenses-ninutt-demo-en-390.png",
    ),
    (
        "Flowt for Business",
        ROOT / "biz3/routes/home-demo-390.png",
        ROOT / "biz3/routes/ai-demo-en-390.png",
        ROOT / "biz3/routes/reports-demo-en-390.png",
    ),
]

PAGE_W = 1200
OUTER, GAP = 48, 56
COL_W = (PAGE_W - OUTER * 2 - GAP) // 2
IMAGE_W = 520
FEATURE_GAP = 64
FONT_PATH = "C:/Windows/Fonts/arial.ttf"
FONT_LABEL = ImageFont.truetype(FONT_PATH, 42)

prepared = []
for title, home_path, ai_path, feature_path in ROWS:
    for path in (home_path, ai_path, feature_path):
        if not path.exists():
            raise SystemExit(f"Missing screenshot: {path}")
    with Image.open(home_path) as opened:
        home = opened.convert("RGB")
    with Image.open(ai_path) as opened:
        ai = opened.convert("RGB")
    with Image.open(feature_path) as opened:
        feature = opened.convert("RGB")

    def fit_width(image):
        height = round(image.height * IMAGE_W / image.width)
        return image.resize((IMAGE_W, height), Image.Resampling.LANCZOS)

    home = fit_width(home)
    ai = fit_width(ai)
    feature = fit_width(feature)
    right_height = ai.height + FEATURE_GAP + feature.height
    prepared.append((title, home, ai, feature, max(home.height, right_height)))

HEADER_H = 40
ROW_HEAD = 72
ROW_GAP = 54
PAGE_H = HEADER_H + sum(ROW_HEAD + height + ROW_GAP for *_, height in prepared) + OUTER
canvas = Image.new("RGB", (PAGE_W, PAGE_H), "#ffffff")
draw = ImageDraw.Draw(canvas)

y = HEADER_H
for title, home, ai, feature, row_height in prepared:
    draw.text((OUTER, y), title, fill="#14553d", font=FONT_LABEL)
    y += ROW_HEAD
    canvas.paste(home, (OUTER, y))
    right_x = OUTER + COL_W + GAP
    canvas.paste(ai, (right_x, y))
    canvas.paste(feature, (right_x, y + ai.height + FEATURE_GAP))
    y += row_height + ROW_GAP

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.crop((0, 0, PAGE_W, y - ROW_GAP + OUTER)).save(OUTPUT, optimize=True)
print(f"Created {OUTPUT}: {PAGE_W}x{y - ROW_GAP + OUTER}")
