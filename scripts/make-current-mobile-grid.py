from pathlib import Path
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "docs/design/current-mobile"
OUT = SOURCE / "contact-sheet.png"
files = sorted(p for p in SOURCE.glob("*.png") if p.name != OUT.name)
cols, gap, label_h, thumb_w, thumb_h = 4, 16, 28, 195, 422
rows = (len(files) + cols - 1) // cols
canvas = Image.new("RGB", (gap + cols * (thumb_w + gap), gap + rows * (thumb_h + label_h + gap)), "#e8efeb")
draw = ImageDraw.Draw(canvas)
font = ImageFont.truetype("arial.ttf", 13)
for index, path in enumerate(files):
    x = gap + (index % cols) * (thumb_w + gap)
    y = gap + (index // cols) * (thumb_h + label_h + gap)
    draw.rounded_rectangle((x, y, x + thumb_w, y + thumb_h + label_h), radius=8, fill="white")
    draw.text((x + 8, y + 7), path.stem, font=font, fill="#17352b")
    image = Image.open(path).convert("RGB").resize((thumb_w, thumb_h), Image.Resampling.LANCZOS)
    canvas.paste(image, (x, y + label_h))
canvas.save(OUT)
print(f"{OUT} — {len(files)} screenshot aktual, viewport HP 390×844")
