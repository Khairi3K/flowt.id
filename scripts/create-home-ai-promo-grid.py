from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


ROOT = Path("docs/design/promo")
OUTPUT = ROOT / "home-ai-individual-business.png"
ROWS = [
    ("Flowt for Individual", ROOT / "pages/individual-home.png", ROOT / "pages/individual-ai.png"),
    ("Flowt for Business", ROOT / "pages/business-home.png", ROOT / "pages/business-ai.png"),
]

PAGE_W, PAGE_H = 1080, 1920
PANEL_W, PANEL_GAP = 400, 40
LEFT = (PAGE_W - PANEL_W * 2 - PANEL_GAP) // 2
TOP, TITLE_H, ROW_GAP = 20, 48, 24
FONT = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 34)

canvas = Image.new("RGB", (PAGE_W, PAGE_H), "#ffffff")
draw = ImageDraw.Draw(canvas)
y = TOP

for title, home_path, ai_path in ROWS:
    draw.text((LEFT, y), title, fill="#14553d", font=FONT)
    image_y = y + TITLE_H
    for column, path in enumerate((home_path, ai_path)):
        if not path.exists():
            raise SystemExit(f"Missing screenshot: {path}")
        with Image.open(path) as opened:
            image = opened.convert("RGB")
            image_h = round(image.height * PANEL_W / image.width)
            image = image.resize((PANEL_W, image_h), Image.Resampling.LANCZOS)
        canvas.paste(image, (LEFT + column * (PANEL_W + PANEL_GAP), image_y))
    y = image_y + image_h + ROW_GAP

OUTPUT.parent.mkdir(parents=True, exist_ok=True)
canvas.crop((0, 0, PAGE_W, PAGE_H)).save(OUTPUT, optimize=True)
print(f"Created {OUTPUT}: {PAGE_W}x{PAGE_H}")
