# Arah visual UX-3 — Arus Zamrud

Status: **dipilih**. UX-3 menambah kedalaman dan ciri visual di atas keputusan hijau owner UX-2 tanpa meniru logo, biru, ilustrasi, atau susunan identik referensi bank.

## Sistem visual

- Kanvas merek hijau tua berpola Flowt → panel saldo terang yang melayang → badan halaman abu-dingin. Shadow bermerek lembut dipakai hanya untuk pemisahan dua tingkat elevasi.
- Pola alir SVG asli memberi identitas pada hero/banner/ilustrasi. Garis berlapis berkontras rendah; tidak dipakai di baris data.
- Gradien dibatasi pada hijau satu keluarga hue dan dua stop. Aksen amber hanya menandai status baru, notifikasi, dan banner terkait.
- Radius dibatasi pada row/control/card/panel: 8/12/20/24 px. Grid ilustrasi 46 × 46, ubin mint 64 px; ikon utilitas memakai Lucide konsisten.
- IBM Plex Sans adalah keluarga antarmuka; uang memakai `font-variant-numeric: tabular-nums` sans. IBM Plex Mono hanya disediakan untuk konteks teknis.
- Gerak transform/opacity mengikuti reduced motion; tidak ada autoplay pada banner.

## Tiga arah yang diuji

Pratinjau aktual Home dan tambah transaksi tersedia di `/dev/directions`, selector A/B/C:

| Arah | Token | Penilaian | Keputusan |
|---|---|---|---|
| A — Zamrud Flowt | `bank-green`, hijau zamrud dingin, abu dingin | Identitas kuat, kontras baik, aksen tetap terkendali | **Dipilih**: paling selaras dengan permintaan hijau dan keterbacaan saldo |
| B — Daun terang | `leaf`, hijau lebih cerah dan tint mint | Lebih ringan, namun hierarki tombol kurang tegas pada layar padat | Tidak dipilih; tetap bisa dilihat dengan memilih B |
| C — Rindang | `forest`, hijau lebih redup dan rona netral | Tenang, tetapi header dan navigasi kehilangan energi | Tidak dipilih; tetap bisa dilihat dengan memilih C |

Alternatif tema UX-2 cobalt/graphite tetap tercatat pada `ux2/direction-v2.md`, namun bukan arah produk aktif. Prototype memakai Home dan form tambah yang nyata, bukan panel swatch.

## Batas implementasi

Palet aktif di `src/styles/tokens.css`; primer `oklch(48% 0.12 157)`, permukaan putih/abu-dingin, hijau tua `oklch(34% 0.085 158)`, mint, dan amber status. Tak ada gradien biru→teal, indigo/ungu, glow atau ilustrasi generik. Detail komponen pada `docs/design/design-system.md`.
