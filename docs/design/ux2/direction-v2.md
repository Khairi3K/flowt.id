# Arah visual Flowt UX-2

Status: **bank-green dipilih**. Arah ini menggantikan Teras Arus UX-1 sebagai tema aktif; arah UX-1 tetap dicatat pada riwayat `direction.md`.

## Keputusan

Owner meminta hijau sebagai warna utama. Varian bank-green mempertahankan batas itu, memakai hijau yang lebih hidup (`oklch(47% 0.105 157)`) pada permukaan putih dan abu dingin. Tanda dan warna nominal tetap menyampaikan arus; elemen merek tidak memenuhi area layar. Arah ini terasa lebih dekat ke buku rekening digital dan memberi kontras yang baik pada ringkasan saldo serta komposer Flowt AI.

Tiga varian diuji pada **HomeDashboard dan AssistantChat asli**, bukan mockup statis. Prototipe ada di `/dev/directions` pada development:

| Varian | Primary | Canvas | Radius row/control/card | Catatan |
|---|---|---|---|---|
| **bank-green (dipilih)** | `#126B49`, hue 157° | `#F3F6F7` | 6/10/12px | Hijau dingin, permukaan putih/abu, ritme tegas. Sesuai batas warna owner. |
| cobalt | `#174F9A`, hue 258° | `#F3F6FB` | 8/12/16px | Kontras AA; terlalu dekat dengan pola biru aplikasi keuangan umum. |
| graphite | `#283948`, hue 242° | `#F4F6F7` | 4/8/10px | Paling tenang tetapi aksi primer kurang punya identitas warna yang kuat. |

Pilih `data-theme="cobalt"` atau `data-theme="graphite"` di prototipe untuk melihat alternatif. Atribut `data-theme="bank-green"` adalah pilihan aktif dan default.

## Token dan huruf

- Palet utama: hijau `#126B49`, hijau aksi gelap `#0E563A`, teks `#172820`, teks sekunder `#52616A`, canvas `#F3F6F7`, permukaan `#FFFFFF`, garis `#D7E0E2`.
- Semantik pengeluaran memakai tanda minus matematis dan warna terracotta yang hemat; tanda tetap membuat makna jelas tanpa bergantung pada warna.
- IBM Plex Sans adalah keluarga UI tunggal. Uang memakai angka tabular sans; IBM Plex Mono masih tersedia untuk konteks kode, bukan nominal.
- Radius dirapatkan pada row/control/card; dua level shadow bertahan hanya untuk permukaan yang perlu elevasi.
- Preferensi gerak menghormati reduced motion; komposer chat menggunakan satu batas dan satu permukaan.

Primary sebelumnya `#0058E0` memiliki hue sekitar 216°. Hue hijau terpilih 157° berjarak **59°**, di atas ambang 40° UX-2. Pemeriksaan kontras palet menghasilkan 24 pasangan dan **0 kegagalan WCAG AA** (`contrast.json`).

## Sumber

Benchmark pola produk tersedia di [`benchmarks.md`](benchmarks.md); audit route, temuan dan regresi ada di [`audit.md`](audit.md). Screenshot prototipe tersimpan di `prototypes/`. Penilaian lintas layar ada di [`rubric.md`](rubric.md).
