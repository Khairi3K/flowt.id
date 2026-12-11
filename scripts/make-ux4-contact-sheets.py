import json
from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageOps

ROOT = Path(__file__).resolve().parents[1]
MANIFEST = ROOT / "docs/design/ux4/coverage.json"
CELL_WIDTH, CELL_HEIGHT = 200, 430
COLUMNS = 5

manifest = json.loads(MANIFEST.read_text(encoding="utf-8"))
routes = manifest["routes"]
font = ImageFont.load_default()

for locale in ("id", "en"):
    cards = []
    for item in routes:
        files = item["screenshots"].get("after", {}).get("390", {}).get(locale, [])
        if not files:
            continue
        path = ROOT / files[0]
        with Image.open(path) as screenshot:
            image = ImageOps.contain(screenshot.convert("RGB"), (CELL_WIDTH - 12, CELL_HEIGHT - 34))
        card = Image.new("RGB", (CELL_WIDTH, CELL_HEIGHT), "#f4f7f4")
        card.paste(image, ((CELL_WIDTH - image.width) // 2, 25))
        ImageDraw.Draw(card).text((7, 6), item["route"], fill="#14241c", font=font)
        cards.append(card)

    rows = (len(cards) + COLUMNS - 1) // COLUMNS
    sheet = Image.new("RGB", (COLUMNS * CELL_WIDTH, rows * CELL_HEIGHT), "#e7eee8")
    for index, card in enumerate(cards):
        sheet.paste(card, ((index % COLUMNS) * CELL_WIDTH, (index // COLUMNS) * CELL_HEIGHT))
    sheet.save(ROOT / f"docs/design/ux4/after-contact-sheet-{locale}.png", optimize=True)

    first_run = []
    for route in ("home", "transactions", "expenses", "budget", "accounts"):
        path = ROOT / f"docs/design/ux4/first-run/{locale}/{route}.png"
        if not path.exists():
            continue
        with Image.open(path) as screenshot:
            image = ImageOps.contain(screenshot.convert("RGB"), (CELL_WIDTH - 12, CELL_HEIGHT - 34))
        card = Image.new("RGB", (CELL_WIDTH, CELL_HEIGHT), "#f4f7f4")
        card.paste(image, ((CELL_WIDTH - image.width) // 2, 25))
        ImageDraw.Draw(card).text((7, 6), f"/{route} · empty", fill="#14241c", font=font)
        first_run.append(card)

    if first_run:
        first_run_sheet = Image.new("RGB", (COLUMNS * CELL_WIDTH, CELL_HEIGHT), "#e7eee8")
        for index, card in enumerate(first_run):
            first_run_sheet.paste(card, (index * CELL_WIDTH, 0))
        first_run_sheet.save(ROOT / f"docs/design/ux4/first-run/contact-sheet-{locale}.png", optimize=True)

print(f"Contact sheets built: {len(routes)} routes per locale.")
