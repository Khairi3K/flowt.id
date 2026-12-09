# Rubrik visual UX-2

Skala 1–5: 1 tidak berfungsi, 3 perlu perbaikan, 4 siap untuk fase frontend, 5 sangat jelas dan matang. Penilaian ini adalah inspeksi heuristik terhadap screenshot dan audit Playwright, bukan hasil studi pengguna.

## Hasil per layar

### Home

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Saldo menjadi fokus pertama, lalu akses cepat, akun, ringkasan, dan transaksi. |
| Keterbacaan | 4 | Nominal memakai sans tabular dan hierarki judul dibedakan jelas. |
| Navigasi | 4 | Lima tujuan utama konsisten dan ada pintu masuk ke laporan serta Flowt AI. |
| Kepadatan | 4 | Empat akses cepat dan ringkasan terlihat tanpa menggeser saldo ke bawah. |
| Aksi | 4 | Target sentuh minimal lolos pada seluruh pasangan viewport audit. |
| Responsif | 4 | Tidak ditemukan overflow atau konten di luar viewport dari 320 sampai 1920px. |
| Konsistensi | 4 | Akun dan riwayat memakai pola baris yang sama dengan layar terkait. |
| Identitas visual | 4 | Hijau bank, permukaan dingin, dan ikon garis membentuk bahasa visual konsisten. |

### Flowt AI

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Header ringkas, kemampuan, saran, pesan, lalu komposer membentuk urutan yang jelas. |
| Keterbacaan | 4 | Batas pesan, nama pengirim, dan status proses dibedakan secara visual. |
| Navigasi | 4 | Riwayat, chat baru, Upload, dan aksi draf tersedia lewat kontrol bernama. |
| Kepadatan | 4 | Layar kosong punya kemampuan dan saran; komposer tetap mudah dijangkau. |
| Aksi | 4 | Kirim, berhenti, lampiran, tutup, dan saran dapat digunakan dengan keyboard dan target sentuh. |
| Responsif | 4 | Chat diuji pada 390px, 420px simulasi keyboard, dan desktop 1280px. |
| Konsistensi | 4 | Kartu transaksi chat memakai komponen uang dan daftar yang sama dengan produk. |
| Identitas visual | 4 | Simbol geometris dan aksen hijau konsisten dengan merek Flowt tanpa emoji menu. |

### Transaksi

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Judul, pencarian, filter ringkas, lalu daftar berdasarkan tanggal. |
| Keterbacaan | 4 | Nominal, jenis arus, kategori, dan akun terbaca pada baris transaksi. |
| Navigasi | 4 | Filter URL dan tautan detail dapat dibuka dan kembali tanpa kehilangan konteks. |
| Kepadatan | 4 | Filter jenis satu baris mengurangi tinggi sebelum daftar dimulai. |
| Aksi | 4 | Filter, pencarian, tambah, edit, hapus, dan urungkan lolos E2E. |
| Responsif | 4 | Audit 320–1920px tidak menemukan overflow, teks terpotong, atau target kecil. |
| Konsistensi | 4 | Kelompok tanggal, baris, dan nominal konsisten dengan Home dan akun. |
| Identitas visual | 4 | Indikator pemasukan/pengeluaran memakai warna semantik bersama tanda nominal. |

### Tambah transaksi dan Upload

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Pemilihan Manual/Flowt AI/Upload mengawali alur lalu form mengikuti urutan pengisian. |
| Keterbacaan | 4 | Label input dan nominal jelas; status demo/upload dijelaskan dalam Bahasa Indonesia. |
| Navigasi | 4 | Tab mempertahankan alur dan upload menuju review sebelum impor disimpan. |
| Kepadatan | 4 | Form satu kolom pada HP menjaga setiap field mudah dipindai. |
| Aksi | 4 | Validasi, pemetaan kolom, duplikat, simpan batch, dan urungkan dites di E2E. |
| Responsif | 4 | Layar upload diuji pada 360, 390, 768, dan 1280px. |
| Konsistensi | 4 | Tombol, field, dialog, serta uang memakai pola dasar aplikasi. |
| Identitas visual | 4 | Pilihan file dan status menggunakan ikon lucide serta aksen hijau bertoken. |

### Akun

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Nama akun dan saldo muncul sebelum ringkasan pemasukan/pengeluaran serta riwayat. |
| Keterbacaan | 4 | Tipe dan mata uang menemani saldo dengan kontras yang diuji. |
| Navigasi | 4 | Daftar dan detail akun memiliki tautan jelas serta jalan kembali. |
| Kepadatan | 4 | Akun dipisahkan per baris sehingga saldo tiap sumber dana tidak bercampur. |
| Aksi | 4 | Tambah, edit, hapus akun kosong, dan pembatasan akun aktif punya tes E2E. |
| Responsif | 4 | Seluruh viewport audit tanpa overflow dan target di bawah 44px. |
| Konsistensi | 4 | Detail akun memakai ringkasan dan riwayat yang sejalan dengan transaksi. |
| Identitas visual | 4 | Monogram netral dipakai sebagai pengganti logo institusi. |

### Pengeluaran

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Periode dan total mendahului tren enam bulan lalu rincian kategori. |
| Keterbacaan | 4 | Grafik memiliki label/ringkasan dan rincian angka dalam daftar. |
| Navigasi | 4 | Filter akun dan tab kategori/akun/merchant membuka transaksi terkait. |
| Kepadatan | 4 | Satu tren dan satu grafik rincian menjaga fokus analisis. |
| Aksi | 4 | Mengubah bulan, akun, kategori, serta irisan grafik sudah diuji E2E. |
| Responsif | 4 | Layout audit meliputi 320–1920px; grafik tidak meluap horizontal. |
| Konsistensi | 4 | Grafik, filter, uang, dan daftar memakai token serta komponen Flowt. |
| Identitas visual | 4 | Warna hijau dan semantik kategori membedakan seri tanpa efek dekoratif. |

### Budget

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Sisa budget dan status bulan tampil sebelum insight dan alokasi. |
| Keterbacaan | 4 | Progress, persentase, batas, dan sisa ditampilkan sebagai teks selain warna. |
| Navigasi | 4 | Bulan, detail alokasi, dan jalur Flowt AI terlihat dari overview. |
| Kepadatan | 4 | Daftar alokasi dan insight ringkas mengurangi bingkai kartu bertingkat. |
| Aksi | 4 | Ubah total, alokasi, salin bulan, saran, edit, dan hapus dicakup E2E. |
| Responsif | 4 | Min-width grid diperbaiki; audit tidak menemukan clipping atau overflow. |
| Konsistensi | 4 | Uang, status, tombol, dan alokasi berbagi pola dengan fitur lain. |
| Identitas visual | 4 | Status memakai warna semantik terukur dan komposisi permukaan sederhana. |

### Laporan keuangan

| Kriteria | Skor | Alasan |
|---|---:|---|
| Hierarki | 4 | Periode/akun mendahului arus kas bersih, ringkasan, lalu grafik dan posisi keuangan. |
| Keterbacaan | 4 | Kurs, mata uang, tanggal, dan ringkasan agregat memiliki label eksplisit. |
| Navigasi | 4 | Filter periode dan akun dapat diubah, termasuk rentang kustom. |
| Kepadatan | 4 | Ringkasan dipisahkan dari rincian kategori dan aset/liabilitas. |
| Aksi | 4 | Perubahan periode/akun mengubah angka; transfer dikecualikan dalam tes E2E. |
| Responsif | 4 | Audit mencakup lebar HP sampai desktop tanpa overflow horizontal. |
| Konsistensi | 4 | Grafik dan nominal memakai komponen serta palet sistem yang sama. |
| Identitas visual | 4 | Data memakai hijau dan warna semantik tanpa gradien atau glow. |

## Uji lima detik (inspeksi heuristik)

Screenshot Home ditampilkan singkat dalam inspeksi tanpa membaca teks kecil:

- Yang kemungkinan terbaca: nama pengguna, total saldo, pintasan tindakan, akun, dan transaksi terbaru.
- Aksi yang paling mudah ditemukan: Tambah lewat tombol pusat nav; Pengeluaran, Budget, dan Transaksi tersedia di nav bawah.
- Akses sekunder yang ditemukan setelah melihat pintasan: Laporan dan Flowt AI.
- Area yang masih layak diuji dengan pengguna nyata: apakah label “Arus kas” langsung dipahami sebagai halaman pengeluaran dan apakah pintasan Impor cukup terlihat.

Hasil ini adalah simulasi lima detik berbasis screenshot, bukan tes partisipan. Contact sheet: [`after-contact-sheet.png`](after-contact-sheet.png) dan [`after/chat/contact-sheet.png`](after/chat/contact-sheet.png). Layout dan aksesibilitas: [`layout-audit.json`](layout-audit.json).
