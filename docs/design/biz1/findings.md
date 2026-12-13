# Findings BIZ-1

| ID | Severity | Temuan | Bukti / dampak | Target |
| --- | --- | --- | --- | --- |
| BZ1 | High | Route Bisnis tidak punya kerangka identitas bersama Personal | `business-shell.tsx` menampilkan chip workspace dan menu sendiri | `BusinessShell`, Brand trigger |
| BZ2 | High | Nav bawah fixed dapat menutupi isi halaman panjang | `journal-390.png` dan `move-390.png` menunjukkan kartu di bawah area nav | Shell dan nav |
| BZ3 | High | Home tidak memiliki komposisi hero/ringkasan Personal dan menampilkan transaksi kurang terbaca | `home-390.png`: header minim konteks, KPI generik, memo berupa `sales_invoice`, tanggal ISO | Business home |
| BZ4 | High | Workspace switcher berduplikasi dan memuat tindakan tambah usaha di menu perpindahan | Switcher desktop/mobile berbeda; Personal punya trigger ketiga | Pemilih mode terpadu |
| BZ5 | Medium | Journal list menampilkan memo kode dan tanggal ISO tanpa label/formating | Screenshot `journal-390.png` | Teks presentasi dan komponen tanggal |
| BZ6 | Medium | Halaman move mengulang CTA per baris dan kurang hirarki kontak/nominal | `move-390.png` | Susunan list/aksi |
| BZ7 | Medium | Menu “Akses cepat” datar dan teks item terlihat terpotong oleh nav | `more-390.png` | Grouping dan scroll-safe |
| BZ8 | Medium | Halaman dengan daftar panjang belum menyisakan ruang nav yang dapat diandalkan | Screenshot home/journal/move | Layout shell |
| BZ9 | Medium | Native select/date masih digunakan pada form bisnis | Hasil grep pada `business-wizard.tsx` dan `business-feature-page.tsx` | SelectField/DateField |
| BZ10 | Medium | Format nominal di banyak tempat dibuat langsung dengan `formatMoney` | Sulit menyamakan penyembunyian, ukuran dan semantik Money | Pola Money |
| BZ11 | Medium | Beranda belum menyajikan arus kas sebagai visual chart shared | Home hanya berisi saldo tercatat | Shared chart |
| BZ12 | Medium | Halaman Bisnis perlu ditinjau id/en karena sejumlah label inline dan enum | `business.ts` punya kamus, namun ada inline labels | Sweep lokalisasi |
| BZ13 | Medium | UI AI Bisnis berpotensi menyimpang dari chat/model picker Personal | Route `ai` dirender oleh dispatcher fitur | Perbandingan & reuse |
| BZ14 | Low | Area sekunder tidak punya hirarki kelompok/quick links konsisten | Nav sekunder dan More list datar | Navigasi informasi |

## Visual inspection register

| ID | Hasil inspeksi awal | Status |
| --- | --- | --- |
| VZ1 | Header bisnis tidak sama dengan personal | Terbukti |
| VZ2 | Grid konten dan batas lebar perlu dicek di 768/1280 | Belum dikonfirmasi capture langsung |
| VZ3 | Home belum mencerminkan hierarki hero dan ringkasan Personal | Terbukti |
| VZ4 | Logo brand bukan pemicu satu-satunya pindah workspace | Terbukti |
| VZ5 | Nav mobile menutup sebagian konten | Terbukti |
| VZ6 | Pola jurnal/kas bukan list style Personal | Terbukti |
| VZ7 | Form native belum menggunakan pola input shared | Terbukti |
| VZ8 | Label status/list belum konsisten | Perlu lintas route |
| VZ9 | Chat AI belum terbukti memakai pola yang sama | Perlu audit route |
| VZ10 | Area sekunder tanpa pengelompokan yang jelas | Terbukti |
| VZ11 | Detail report/form belum dievaluasi per route | Belum dikonfirmasi capture langsung |

## Hasil setelah perbaikan

| ID | Hasil verifikasi | Status |
| --- | --- | --- |
| VZ1, VZ4 | Wordmark Flowt menjadi satu pemilih konteks dengan dua pilihan dan state aktif; tombol Escape mengembalikan fokus | Selesai |
| VZ2, VZ8 | 38 route tidak overflow pada 360/390/768/1280; shell menyediakan nav bersama dan padding konten | Selesai |
| VZ3 | Home memakai hero hijau statis, ringkasan, tindakan dan aktivitas dengan label manusia | Selesai |
| VZ5 | Nav bawah lima tujuan bersama, tombol Tambah terpusat; Axe dan overflow lulus di matrix | Selesai |
| VZ6, VZ8 | List jurnal melokalkan tanggal dan sumber; area tabel report bisa diakses keyboard | Selesai |
| VZ7 | Tidak ada native `<select>` atau `input[type=date]` di komponen bisnis; kontrol bersama dipakai | Selesai |
| VZ9 | Chat memakai model picker bersama dan menampilkan respons mock sesuai batas fitur BIZ-1 | Selesai |
| VZ10 | Akses cepat dikelompokkan menurut fungsi bisnis | Selesai |
| VZ11 | Form dan detail diliput matrix; fokus visual manual dibandingkan pada enam route utama | Selesai |

Capture final: 304 screenshot (38 route × 2 locale × 4 viewport), Axe critical/serious: 0, overflow: 0. Montage before/after untuk route yang punya baseline: `docs/design/biz1/montage/`.

