# Temuan BIZ-2

| ID | Status | Alasan/temuan | Commit | Bukti |
|---|---|---|---|---|
| R1 | Fixed | Halaman fitur kini memakai gutter dari Page bersama pada layar pendukung; cek rute memastikan konten tidak meluber. | c17b1ab | `after/step7/`; 11 route pada 360/390/768, Axe id 390 lulus. |
| R2 | Fixed | CTA faktur ganda di header/ujung daftar dihapus; pembuatan tersedia dari sheet tambah dan empty state kontekstual. | 39d831d | `after/step4/sales-empty-id-390.png`; E2E alur kosong. |
| R3 | Fixed | Filter faktur dan tagihan memakai chip dengan hitungan Semua/Belum dibayar/Terlambat/Lunas. | 39d831d | `after/step4/sales-running-id-390.png`; filter dan pencarian E2E. |
| R4 | Fixed | Daftar kosong menjelaskan langkah awal dan menyediakan tindakan yang sesuai. | 39d831d | `after/step4/sales-empty-id-390.png`, `purchases-empty-id-390.png`; E2E. |
| R5 | Fixed | Composer memakai lebar fokus, AppBar tunggal, input uang format langsung, dan CTA penuh. | e04356a | `after/step5/`; E2E memeriksa 360/390/768 dan id/en. |
| R6 | Fixed | Indeks laporan kini memprioritaskan laba periode, saldo terbuka dan chart enam bulan; detail tiap jenis laporan menampilkan headline serta sumber yang relevan. | 8437c04 | `after/step6/`; E2E index/detail 360/390/768, Axe serious/critical 0, CSV tetap tersedia. |
| R7 | Fixed | Nav kini memakai tinggi 64px ditambah safe area, ruang konten bawah, dan label tambah terpisah 6px dari tombol. | 821f82d | `after/step1/personal-home-390.png`; tes mengukur kotak glyph/label dan gutter. |
| R8 | Fixed | Shell Home tidak mengulang AppBar; nama usaha dan hero saldo menjadi satu susunan. | 6a9ea8a | `after/step3/running-id-390.png`; 360/768/1280 juga dicek. |
| R9 | Fixed | Saldo kas & bank menjadi kesimpulan utama dan tautan menuju aktivitas kas. | 6a9ea8a | `after/step3/new-id-390.png`; E2E menghitung satu headline saldo. |
| R10 | Fixed | Arus masuk/keluar divisualisasikan pada chart dengan pilihan 7/30/90 hari. | 6a9ea8a | `after/step3/running-id-390.png`; E2E menguji rentang, Axe lulus. |
| R11 | Fixed | State baru memberi checklist tindakan usaha tanpa menyebut demo; pembuatan dipusatkan pada tombol tambah. | 6a9ea8a | `after/step3/new-id-390.png`; E2E cek shortcut ganda tidak ada dan sheet berisi 7 aksi. |
| R12 | Fixed | Nama usaha, angka saldo, judul bagian, dan detail memakai tingkat ukuran berbeda. | 6a9ea8a | `after/step3/running-id-390.png`; Axe serious/critical 0. |
| R13 | Fixed | Aktivitas dikelompokkan per tanggal, memakai ikon jenis transaksi, konteks kas, dan nominal kas tanpa status lunas palsu. | 6a9ea8a | `after/step3/running-id-390.png`; nominal Rp0 tidak dirender. |
| R14 | Fixed | Pemilih mode sekarang menu dua item di bawah wordmark, mendukung keyboard/Escape dan mengingat rute terakhir per mode. | 821f82d | `after/step1/mode-menu-390.png`; Playwright memeriksa posisi, item, Escape, dan fokus. |
| R15 | Fixed | KPI kosong memakai pesan “Belum ada nilai” dan bar aging netral; angka nol aktivitas disembunyikan. | 6a9ea8a | `after/step3/new-id-390.png`; unit test memastikan bar zero tidak terisi. |
| R16 | Fixed | Hero menampilkan nama usaha dan periode saja; mode akuntansi tidak ditempel di sana. | 6a9ea8a | `after/step3/running-id-390.png`. |
| R17 | Fixed | Komponen status, ikon entitas, avatar, KPI, aging, grafik, dan baris aktivitas kini memakai satu set token dan pola bersama. | de08389 | `after/step2/components-{360,390,768}.png`; 4 unit test dan Axe showcase lulus. |
| R18 | Fixed | Kontak dan produk/jasa kini punya pencarian, filter tipe, dialog tambah yang responsif, dan state hasil kosong yang jelas. | final BIZ-2 | `after/step7/contacts-*`, `items-*`; full E2E menguji pencarian, pembuatan, serta Axe/responsivitas. |
| R19 | Fixed | Nama usaha di Home membuka pemilih workspace hanya jika ada beberapa bisnis; pilihan mengganti workspace aktif lewat repository yang ada. | final BIZ-2 | `after/step1/business-picker-{360,390,768}.png`; E2E memeriksa pergantian, Axe, dan tiga lebar. |
| P1 | Fixed | Kesimpulan saldo berada sebelum rincian piutang, grafik, dan aktivitas. | 6a9ea8a | `after/step3/running-id-390.png`. |
| P2 | Fixed | Home memakai satu hero dan empat seksi isi, dengan tautan ke halaman rincian. | 6a9ea8a | E2E memastikan empat seksi isi; `after/step3/`. |
| P3 | Fixed | Tugas tertunggak muncul sebelum piutang dan chart. | 6a9ea8a | `after/step3/running-id-390.png`. |
| P4 | Fixed | Aksi pembuatan berada pada sheet tombol tambah; shortcut kartu ganda di Home dihapus. | 6a9ea8a | E2E memastikan 7 tautan di sheet dan tak ada `.biz-quick-actions`. |
| P5 | Fixed | Nilai pembanding periode tidak ditampilkan karena tidak tersedia dari sumber saat ini. | 6a9ea8a | State Baru/Berjalan pada `after/step3/`. |
| P6 | Fixed | Garis pemasukan memakai hijau, arus keluar abu-abu, dan status piutang memakai warna semantik tersendiri. | 6a9ea8a | `after/step3/running-id-390.png`; design token check lulus. |
| P7 | Fixed | Faktur dan tagihan dikelompokkan menurut Terlambat/Belum jatuh tempo/Lunas. | 39d831d | `after/step4/sales-running-id-390.png`; `after/step4/purchases-running-id-390.png`. |
| P8 | Fixed | State usaha baru mengarahkan ke catat penjualan pertama. | 6a9ea8a | `after/step3/new-id-390.png`; E2E menguji akses sheet tambah. |
| P9 | Fixed | Penjualan tunai, faktur dan pembayaran, biaya, tagihan/pembayaran, pindah dana, dan setoran/prive dapat diselesaikan dari composer ponsel. | e04356a | `after/step5/`; E2E menjalankan alur simpan faktur, bayar, biaya, owner flow, dan pindah dana. |
| P10 | Fixed | Input nominal dikelompokkan langsung; penerbitan dan pembayaran faktur memberi konfirmasi spesifik. | e04356a | `after/step5/`; E2E mengecek pemformatan dan role=status pasca-simpan. |
| P11 | Fixed | Jarak seksi mengikuti token dan pengisi statis di antara isi utama dihapus. | 6a9ea8a | Capture Home 360/390/768/1280px; `design:check` lulus. |
