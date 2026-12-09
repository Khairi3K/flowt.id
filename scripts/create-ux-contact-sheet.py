"""Build a contact sheet from UX-1 full-page Playwright captures."""

from argparse import ArgumentParser
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


SCREENS = [
    ("Home", "_home", "_home"),
    ("Pengeluaran", "_expenses", "_expenses"),
    ("Tambah manual", "_add", "_add"),
    ("Tambah AI", "_add_tab=ai", "_add_tab=ai"),
    ("Upload", "_add_tab=upload", "_add_tab=upload"),
    ("Review upload", "_add_review", "_add_review"),
    ("Transaksi", "_transactions", "_transactions"),
    ("Detail transaksi", "_transactions_tx-2026-07-05-0", "_transactions_tx-2026-07-05-0"),
    ("Budget", "_budget", "_budget"),
    ("Detail budget", "_budget_budget-2026-12-other-expense", "_budget_budget-2026-09-total"),
    ("Akun", "_accounts", "_accounts"),
    ("Tambah akun", "_accounts_new", "_accounts_new"),
    ("Detail akun", "_accounts_acc-bca", "_accounts_acc-bca"),
    ("Laporan", "_reports", "_reports"),
    ("Tagihan", "_bills", "_bills"),
    ("Detail tagihan", "_bills_bill-internet", "_bills_bill-internet"),
    ("Target", "_targets", "_targets"),
    ("Flowt AI", "_assistant", "_assistant"),
    ("Pengaturan", "_settings", "_settings"),
    ("Pusat bantuan", "_help", "_help"),
    ("Premium", "_premium", "_premium"),
    ("Weekly Recap", "_recap", "_recap"),
    ("Galeri komponen", "_dev_components", "_dev_components"),
    ("Onboarding", "_onboarding", "_onboarding"),
    ("Masuk", "_masuk", "_masuk"),
    ("Daftar", "_daftar", "_daftar"),
    ("Lupa kata sandi", "_lupa-password", "_lupa-password"),
]

parser = ArgumentParser()
parser.add_argument("capture_root", type=Path)
parser.add_argument("output", type=Path)
args = parser.parse_args()

tile_width, tile_height, label_height = 195, 422, 28
gap, columns = 16, 4
rows = (len(SCREENS) + columns - 1) // columns
sheet = Image.new(
    "RGB",
    (gap + columns * (tile_width + gap), gap + rows * (tile_height + label_height + gap)),
    "#f3f0e7",
)
draw = ImageDraw.Draw(sheet)
font = ImageFont.load_default()

is_before = args.capture_root.name == "before"
for index, (label, after_slug, before_slug) in enumerate(SCREENS):
    slug = before_slug if is_before else after_slug
    source = args.capture_root / slug / "390x844-demo.png"
    if not source.is_file():
        raise SystemExit(f"Missing screenshot: {source}")
    image = Image.open(source).convert("RGB")
    image = image.crop((0, 0, min(image.width, 390), min(image.height, 844)))
    image = image.resize((tile_width, tile_height), Image.Resampling.LANCZOS)
    column, row = index % columns, index // columns
    x, y = gap + column * (tile_width + gap), gap + row * (tile_height + label_height + gap)
    draw.text((x, y + 5), label, fill="#19251c", font=font)
    sheet.paste(image, (x, y + label_height))

args.output.parent.mkdir(parents=True, exist_ok=True)
sheet.save(args.output, optimize=True)
print(f"Saved {len(SCREENS)} screens to {args.output} ({sheet.width}x{sheet.height})")
