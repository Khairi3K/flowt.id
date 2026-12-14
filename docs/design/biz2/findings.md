# Temuan BIZ-2

| ID | Status | Alasan/temuan | Commit | Bukti |
|---|---|---|---|---|
| R1 | Todo | Gutter halaman belum konsisten. | — | Capture aktual menyusul. |
| R2 | Todo | Ada jalur buat faktur di daftar dan di navigasi. | — | Audit route Penjualan menyusul. |
| R3 | Todo | Filter daftar faktur memakai select kustom, bukan chip hitungan. | — | Audit route Penjualan menyusul. |
| R4 | Todo | Empty state belum memberi orientasi dan aksi yang jelas. | — | Audit route kosong menyusul. |
| R5 | Todo | Composer belum menjadi fokus layar dan money input belum memformat langsung. | — | Audit composer menyusul. |
| R6 | Todo | Indeks laporan berupa teks ringkasan tanpa grafik. | — | Audit route laporan menyusul. |
| R7 | Fixed | Nav kini memakai tinggi 64px ditambah safe area, ruang konten bawah, dan label tambah terpisah 6px dari tombol. | BIZ-2 tahap 1 | `after/step1/personal-home-390.png`; tes mengukur kotak glyph/label dan gutter. |
| R8 | Todo | Shell menampilkan header berulang dan hero terpisah. | — | Capture Home tersimpan di biz1/after/home-390.png. |
| R9 | Todo | Hero belum menampilkan angka kas utama. | — | Capture Home tersimpan di biz1/after/home-390.png. |
| R10 | Todo | Ringkasan arus kas tidak memvisualisasikan arus. | — | Capture Home tersimpan di biz1/after/home-390.png. |
| R11 | Todo | Copy penyiapan menyebut demo dan akses cepat tidak spesifik. | — | Audit Home menyusul. |
| R12 | Todo | Hirarki judul seksi dan halaman terlalu dekat. | — | Audit Home menyusul. |
| R13 | Todo | Aktivitas terbaru belum memberi konteks dan ikon entitas. | — | Capture Home tersimpan di biz1/after/home-390.png. |
| R14 | Fixed | Pemilih mode sekarang menu dua item di bawah wordmark, mendukung keyboard/Escape dan mengingat rute terakhir per mode. | BIZ-2 tahap 1 | `after/step1/mode-menu-390.png`; Playwright memeriksa posisi, item, Escape, dan fokus. |
| R15 | Todo | Nilai nol di ringkasan belum punya state awal yang disengaja. | — | Audit Home menyusul. |
| R16 | Todo | Label mode akuntansi tampil di hero. | — | Capture Home tersimpan di biz1/after/home-390.png. |
| R17 | Fixed | Komponen status, ikon entitas, avatar, KPI, aging, grafik, dan baris aktivitas kini memakai satu set token dan pola bersama. | BIZ-2 tahap 2 | `after/step2/components-{360,390,768}.png`; 4 unit test dan Axe showcase lulus. |
| P1 | Todo | Kesimpulan utama perlu mendahului rincian pada tiap layar. | — | Matriks prinsip menyusul. |
| P2 | Todo | Home perlu maksimal enam blok dengan jalur ke detail. | — | Matriks prinsip menyusul. |
| P3 | Todo | Tugas yang perlu ditindak belum mendahului grafik. | — | Matriks prinsip menyusul. |
| P4 | Todo | Aksi pembuatan belum terpusat pada sheet tambah. | — | Tes navigasi menyusul. |
| P5 | Todo | Pembanding periode perlu disembunyikan bila tidak tersedia. | — | Tes state menyusul. |
| P6 | Todo | Warna tren perlu dibedakan dari warna status. | — | Audit token dan grafik menyusul. |
| P7 | Todo | Daftar perlu dikelompokkan untuk menjawab kebutuhan pengguna. | — | Audit daftar menyusul. |
| P8 | Todo | Empty state perlu menjelaskan langkah pertama. | — | Tes state menyusul. |
| P9 | Todo | Lima tugas utama perlu mudah diselesaikan dari ponsel. | — | E2E alur menyusul. |
| P10 | Todo | Form perlu format langsung dan konfirmasi simpan spesifik. | — | E2E alur menyusul. |
| P11 | Todo | Ruang antarbagian perlu konsisten dan tanpa pengisi. | — | Audit screenshot menyusul. |
