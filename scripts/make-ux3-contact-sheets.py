from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path("docs/design/ux3/after")
FONT = ImageFont.truetype("arial.ttf", 14)
SMALL = ImageFont.truetype("arial.ttf", 12)


def sheet(files: list[Path], output: Path, columns: int, thumb: tuple[int, int]) -> None:
    gap, label_h = 14, 28
    rows = (len(files) + columns - 1) // columns
    width = columns * thumb[0] + (columns + 1) * gap
    height = rows * (thumb[1] + label_h) + (rows + 1) * gap
    canvas = Image.new("RGB", (width, height), "#edf3f0")
    draw = ImageDraw.Draw(canvas)
    for index, path in enumerate(files):
        image = Image.open(path).convert("RGB")
        image.thumbnail(thumb, Image.Resampling.LANCZOS)
        x = gap + (index % columns) * (thumb[0] + gap)
        y = gap + (index // columns) * (thumb[1] + label_h + gap)
        card = Image.new("RGB", thumb, "white")
        card.paste(image, ((thumb[0] - image.width) // 2, 0))
        canvas.paste(card, (x, y))
        draw.text((x, y + thumb[1] + 5), path.stem.replace("-", " "), fill="#172820", font=SMALL)
    output.parent.mkdir(parents=True, exist_ok=True)
    canvas.save(output)


screens = sorted((ROOT / "screens/390").glob("*.png"))
sheet(screens, ROOT / "after-contact-sheet.png", 4, (195, 422))
sheet(screens, ROOT.parent / "after-contact-sheet.png", 4, (195, 422))
chat = sorted((ROOT / "chat").glob("*.png"))
sheet(chat, ROOT / "chat-contact-sheet.png", 3, (260, 563))
sheet(chat, ROOT.parent / "chat-contact-sheet.png", 3, (260, 563))
for scale in ("1x", "3x"):
    icons = sorted((ROOT / f"assets/{scale}").glob("*.png"))
    sheet(icons, ROOT / f"assets-sheet-{scale}.png", 5, (96, 96))

reference = Image.open("docs/design/reference/inspirasi/mybca-home.png").convert("RGB")
reference = reference.resize((390, 844), Image.Resampling.LANCZOS)
home = Image.open(ROOT / "screens/390/home.png").convert("RGB").resize((390, 844), Image.Resampling.LANCZOS)
pair = Image.new("RGB", (390 * 2 + 30, 844 + 48), "#edf3f0")
draw = ImageDraw.Draw(pair)
draw.text((0, 8), "myBCA — owner reference", fill="#172820", font=FONT)
draw.text((405, 8), "Flowt — UX-3", fill="#172820", font=FONT)
pair.paste(reference, (0, 48))
pair.paste(home, (405, 48))
pair.save(ROOT / "side-by-side.png")
