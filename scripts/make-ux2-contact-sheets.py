from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("docs/design/ux2/after")
FONT = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 14)
SMALL = ImageFont.truetype("C:/Windows/Fonts/arial.ttf", 12)
BG = "#e9eef0"
TILE = "#ffffff"
WIDTH = 220
HEIGHT = 500
GAP = 12
COLS = 4


def make_sheet(paths: list[Path], output: Path) -> None:
    rows = (len(paths) + COLS - 1) // COLS
    sheet = Image.new("RGB", (GAP + COLS * (WIDTH + GAP), GAP + rows * (HEIGHT + GAP)), BG)
    draw = ImageDraw.Draw(sheet)
    for index, path in enumerate(paths):
        x = GAP + (index % COLS) * (WIDTH + GAP)
        y = GAP + (index // COLS) * (HEIGHT + GAP)
        draw.rounded_rectangle((x, y, x + WIDTH, y + HEIGHT), radius=8, fill=TILE)
        draw.text((x + 8, y + 6), path.stem, fill="#172820", font=FONT)
        with Image.open(path) as image:
            image.thumbnail((WIDTH - 16, HEIGHT - 40))
            sheet.paste(image.convert("RGB"), (x + (WIDTH - image.width) // 2, y + 32))
    output.parent.mkdir(parents=True, exist_ok=True)
    sheet.save(output, optimize=True)


screens = sorted((ROOT / "screens").glob("*-390.png"))
chats = sorted(path for path in (ROOT / "chat").glob("*.png") if path.name != "contact-sheet.png")
make_sheet(screens, Path("docs/design/ux2/after-contact-sheet.png"))
make_sheet(chats, ROOT / "chat" / "contact-sheet.png")
