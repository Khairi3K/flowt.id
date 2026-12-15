from pathlib import Path
from PIL import Image, ImageDraw, ImageFont, ImageFilter, ImageOps

ROOT = Path(__file__).resolve().parents[1] / "docs/design/l2"
FONT = ImageFont.load_default()
CELL_W, CELL_H, GAP = 200, 430, 12

def make_sheet(phase: str, locale: str) -> None:
    paths = sorted((ROOT / phase / "matrix/390" / locale).glob("*.png"))
    columns = 5
    rows = (len(paths) + columns - 1) // columns
    sheet = Image.new("RGB", (columns * CELL_W, rows * CELL_H), "#e9eeeb")
    draw = ImageDraw.Draw(sheet)
    for index, path in enumerate(paths):
        with Image.open(path) as source:
            tile = ImageOps.contain(source.convert("RGB"), (CELL_W - GAP, CELL_H - 32))
        x, y = (index % columns) * CELL_W, (index // columns) * CELL_H
        draw.text((x + 5, y + 4), path.stem.replace("__", "/"), fill="#14241c", font=FONT)
        sheet.paste(tile, (x + (CELL_W - tile.width) // 2, y + 26))
    sheet.save(ROOT / f"{phase}-contact-sheet-{locale}.png", optimize=True)

for locale in ("id", "en"):
    make_sheet("before", locale)
    make_sheet("after", locale)

before_path = ROOT / "before/matrix/390/id/home.png"
after_path = ROOT / "after/matrix/390/id/home.png"
panels = []
for title, path in (("Before · UX-4 baseline", before_path), ("After · UX-5", after_path)):
    with Image.open(path) as source:
        image = ImageOps.contain(source.convert("RGB"), (390, 844))
    panel = Image.new("RGB", (402, 878), "#e9eeeb")
    ImageDraw.Draw(panel).text((8, 8), title, fill="#14241c", font=FONT)
    panel.paste(image, ((402 - image.width) // 2, 28))
    panels.append(panel)
montage = Image.new("RGB", (804, 878), "#e9eeeb")
for index, panel in enumerate(panels):
    montage.paste(panel, (index * 402, 0))
montage.save(ROOT / "before-after.png", optimize=True)

parity_paths = [
    ("Personal home", ROOT / "after/matrix/390/id/home.png"),
    ("Business home", ROOT / "after/matrix/390/id/biz__bizId.png"),
    ("Personal AI", ROOT / "after/matrix/390/id/assistant.png"),
    ("Business AI", ROOT / "after/390/id/business-assistant.png"),
]
parity = Image.new("RGB", (804, 878), "#e9eeeb")
for index, (title, path) in enumerate(parity_paths):
    with Image.open(path) as source:
        image = source.convert("RGB").crop((0, 0, min(source.width, 390), min(source.height, 844)))
    x, y = (index % 2) * 402, (index // 2) * 439
    ImageDraw.Draw(parity).text((x + 8, y + 6), title, fill="#14241c", font=FONT)
    image.thumbnail((390, 410))
    parity.paste(image, (x + 6, y + 26))
parity.save(ROOT / "parity-contact-sheet.png", optimize=True)

for source_name in ("home", "assistant", "transactions", "budget"):
    source_path = ROOT / f"after/matrix/390/id/{source_name}.png"
    if source_path.exists():
        with Image.open(source_path) as source:
            image = ImageOps.contain(source.convert("RGB"), (390, 844))
        image = ImageOps.grayscale(image).filter(ImageFilter.GaussianBlur(3))
        image.save(ROOT / f"five-second-{source_name}.png", optimize=True)

print("UX-5 evidence created: contact sheets, before/after, parity, grayscale and blur snapshots.")
