# Audit UX-2

## Kondisi awal

Baseline suite lulus sebelum perubahan: typecheck, lint, 144 unit test, build, dan 63 E2E. Screenshot UX-1 disalin ke `before/` sebagai pembanding. Hasil setelah redesign direkam pada `after/` dan contact sheet.

| Route/area | Temuan | Tingkat | Akar masalah | Perbaikan UX-2 |
|---|---|---:|---|---|
| `/assistant`, kosong | Area tengah hampa; mascot senyum generik; enam chip membungkus hingga baris terakhir terpotong | Tinggi | Empty state memakai satu hero dekoratif dan `flex-wrap` | Tanda geometris, empat kemampuan berbentuk grid, saran satu baris yang digeser |
| `/assistant`, komposer | Border ganda, textarea punya resize native, ikon kirim tampak sebagai lingkaran kosong | Kritis | Komponen Textarea membungkus native textarea dengan permukaan/border sendiri; kelas resize-none tidak konsisten terhadap komponen | Ganti textarea langsung di composer, `resize:none`, ikon panah eksplisit; uji regresi |
| `/assistant`, header | Header biru/warna merek berupa satu blok padat, mode demo dalam pil terpisah | Sedang | Header tidak berbagi permukaan dengan layar chat dan status mengambil hierarki utama | Header penuh permukaan netral dengan identitas geometris dan status sekunder |
| Navigasi bawah | Label “Keluar” ambigu sebagai logout; label bisa terpotong; bantalan bawah bergantung safe-area | Tinggi | Label terlalu pendek/ambigu dan padding bawah bernilai nol di perangkat tanpa inset | Ganti tujuan menjadi “Arus kas”; padding minimal 8px ditambah safe-area |
| Nominal | Font uang monospace menghasilkan titik pemisah yang renggang; USD menghilangkan nol desimal | Tinggi | Token `.font-money` menunjuk IBM Plex Mono dan formatter memakai minimum digit nol | Pakai sans tabular; mata uang non-IDR menampilkan jumlah desimal penuh |
| `/home` | Saldo/akun belum jadi hierarki utama | Tinggi | Kartu dan aksi saling bersaing | Saldo fokus pertama, aksi 4 kolom, akun horizontal, ringkasan, lalu transaksi. |
| `/transactions` | Kontrol pencarian dan filter memakan tinggi | Sedang | Filter tidak dekat pencarian; row terpisah | Tombol filter ikon berdampingan dengan pencarian; chip jenis satu baris dan daftar berkelompok. |
| `/expenses` | Tren dan pilihan kategori perlu dapat dipindai | Sedang | Sumbu/legenda tidak cukup kuat di layar kecil | Grafik batang enam bulan, periode aktif, label data dan kategori yang dapat difilter. |
| `/budget` | Insight dan alokasi berulang dalam bingkai kartu | Sedang | Kepadatan card-in-card | Ringkasan singkat, insight satu kalimat, baris alokasi, dan akses Flowt AI sederhana. |

## Perbaikan yang sudah diterapkan

- Composer chat menggunakan satu textarea native dan satu permukaan luar. Tombol kirim/berhenti kini memakai ikon jelas dan accessible name.
- Kuota berada di dalam composer; status menonjol ketika sisa tiga pesan atau kurang.
- Empty state menggunakan empat kemampuan dan saran horizontal. Saran terakhir dapat dicapai pada 320, 360, dan 390px.
- Menu lampiran membuka sheet dengan pilihan kamera, galeri, atau file ke route Upload yang sudah ada.
- Nominal memakai sans tabular; format USD mempertahankan dua desimal. Navigasi memakai label “Arus kas” dan ruang bawah minimal.

## Audit akhir

Playwright memeriksa 245 pasangan route/viewport pada 320, 360, 390, 430, 768, 1280, dan 1920px. Hasil final: 0 overflow horizontal, 0 elemen di luar viewport, 0 teks terpotong, 0 target sentuh di bawah 44px, 0 overlap fixed, 0 konten tertutup nav, 0 pelanggaran axe, dan tidak ada nilai radius atau jarak terukur di luar skala tema. Laporan terstruktur ada di `layout-audit.json`.

Akar overflow detail Budget adalah minimum intrinsik dari anak grid/flex pada kartu; kolom utama dan kartu ditetapkan `minmax(0,1fr)`/`min-w-0`. Target 40px berasal dari tautan ikon Kembali dan tombol ikon; keduanya kini memiliki minimum 44px.

### Bug chat yang ditutup

- Border ganda dan resize native pada textarea: satu wadah dan `resize:none` dengan auto-grow sampai lima baris.
- Tombol kirim kosong: panah dan persegi berhenti diberi nama aksesibel.
- Saran yang terpotong: satu baris horizontal dengan scroll dan snap.
- Status demo terlalu dominan: menjadi teks status sekunder pada header.
- Menu chat tertinggal terbuka sesudah memilih aksi: menu ditutup saat membuat chat atau membuka riwayat.
- Kartu transaksi chat memakai pola `Money`, `ListGroup`, dan `TransactionRow` yang sama dengan daftar utama.

### Batas pengukuran

Viewport 390×420 adalah simulasi layar pendek untuk keyboard; keyboard iOS/Android dan safe-area nyata tetap memerlukan checklist perangkat fisik. Audit mencatat CLS 0.1397 pada `/dev/directions` di 768px; halaman ini adalah prototipe development yang memuat Home dan Chat bersama. CLS maksimum pada route produk tetap di bawah 0,1. Nilai prototipe development tidak dipakai sebagai metrik route produk.
