from pathlib import Path
from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
PUBLIC = ROOT / "public"
ICONS = PUBLIC / "icons"
DEEP = "#064e39"
WHITE = "#ffffff"
DETAIL = "#a8d9be"
WHITE_MARK = "M112 321 227 139l64 102 55-76 54 40-142 177-65-102-39 62z"
DETAIL_MARK = "m112 321 92-20-40 62z"
WHITE_POINTS = [(112, 321), (227, 139), (291, 241), (346, 165), (400, 205), (258, 382), (193, 280), (154, 342)]
DETAIL_POINTS = [(112, 321), (204, 301), (164, 363)]
SCALE = 4


def icon(size: int, maskable: bool = False) -> Image.Image:
    canvas = Image.new("RGB", (size * SCALE, size * SCALE), DEEP)
    draw = ImageDraw.Draw(canvas)
    if not maskable:
        radius = round(size * SCALE * 112 / 512)
        draw.rounded_rectangle((0, 0, size * SCALE - 1, size * SCALE - 1), radius=radius, fill=DEEP)
    # Maskable artwork stays inside the central 80% safe area.
    artwork_scale = size * SCALE * (0.78 if maskable else 1) / 512
    offset = (size * SCALE - 512 * artwork_scale) / 2

    def scale_points(points):
        return [(offset + x * artwork_scale, offset + y * artwork_scale) for x, y in points]

    draw.polygon(scale_points(WHITE_POINTS), fill=WHITE)
    draw.polygon(scale_points(DETAIL_POINTS), fill=DETAIL)
    return canvas.resize((size, size), Image.Resampling.LANCZOS)


def main() -> None:
    ICONS.mkdir(parents=True, exist_ok=True)
    (ICONS / "flowt-mark.svg").write_text(
        '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512">'
        f'<rect width="512" height="512" rx="112" fill="{DEEP}"/>'
        f'<path d="{WHITE_MARK}" fill="{WHITE}"/>'
        f'<path d="{DETAIL_MARK}" fill="{DETAIL}"/>'
        '</svg>\n',
        encoding="utf-8",
    )
    for size in (192, 512):
        icon(size).save(ICONS / f"flowt-{size}.png", optimize=True)
        icon(size, maskable=True).save(ICONS / f"flowt-maskable-{size}.png", optimize=True)
    icon(180).save(PUBLIC / "apple-touch-icon.png", optimize=True)


if __name__ == "__main__":
    main()
