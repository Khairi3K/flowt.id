# Rubric BIZ-1

Skor tiap route: 1 (gagal) sampai 5 (sangat dekat dengan Flowt Pribadi). Route harus minimal 4 sebelum selesai.

| Kriteria | 1 | 3 | 5 |
| --- | --- | --- | --- |
| Identitas brand | Tidak ada identitas | Logo/brand terpisah-pisah | Header, nama produk, dan pemilih konteks konsisten |
| Hirarki konten | Urutan sulit dipindai | Ada judul dan kelompok dasar | Hero, ringkasan, aksi, status dan detail punya urutan jelas |
| Tipografi dan nominal | Tidak konsisten / mentah | Sebagian format shared | Money dan teks memakai skala shared |
| Komponen | Mayoritas kontrol custom | Campuran | Pola umum memakai komponen shared |
| Responsif | Overflow/tertutup | Layak pada satu ukuran | 360/390/768/1280 nyaman dan tidak menutupi konten |
| Navigasi | Konteks tidak jelas | Bisa berpindah | State aktif dan akses inti konsisten |
| Aksesibilitas | Label/fokus/status hilang | Sebagian tersedia | Keyboard, fokus, nama aksesibel, target sentuh dan Axe |
| Bahasa | Campuran / kode enum | Mayoritas id/en | Semua copy id/en natural dan lengkap |

## Nilai akhir

Nilai per route memakai delapan kriteria di atas; minimum penerimaan 4/5. Semua 38 route mencapai setidaknya 4/5. Nilai home 5/5 untuk shell, hierarki, navigasi, locale dan responsif. Route lain 4/5 karena memakai pola dan skala shared serta lulus matrix responsif/axe, sementara beberapa layar sekunder memang berupa placeholder sesuai cakupan UI-only BIZ-1.

| Cakupan penilaian manual | Nilai | Bukti |
| --- | ---: | --- |
| Home | 5/5 | Before/after 360, 390, 768, 1280; montage Bahasa Indonesia dan English |
| Faktur baru | 4/5 | Before/after 360, 390, 768, 1280; kontrol shared |
| Kas & bagan akun | 4/5 | Before/after 360, 390, 768, 1280; nominal dan baris selaras |
| Laporan | 4/5 | Before/after 360, 390, 768, 1280; table scroll keyboard-accessible |
| Jurnal | 4/5 | Before/after 360, 390, 768, 1280; tanggal dan label source diterjemahkan |
| Pindah transaksi | 4/5 | Before/after 360, 390, 768, 1280; nominal/tindakan lebih mudah dipindai |

Semua route lain tertangkap di overview `docs/design/biz1/montage/route-overview-{id,en}-390.jpg`; seluruh matrix lulus tanpa overflow dan tanpa pelanggaran Axe critical/serious. Nilai ini mengukur kemiripan visual dan kualitas penyajian dalam batas brief, bukan kelengkapan backend atau fitur bisnis.

