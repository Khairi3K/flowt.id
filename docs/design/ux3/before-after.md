# UX-3 — sebelum dan sesudah

Sumber sebelum: `docs/design/ux3/before/` (capture audit dari UX-2). Hasil sesudah: `docs/design/ux3/after/`. Capture utama memakai 390 × 844; layout audit menguji seluruh ukuran perangkat di `device-checklist.md`.

| Area | Sebelum | Sesudah |
|---|---|---|
| Home | Header hijau pendek dan kartu saldo datar; sapaan lama | Kanvas hero beralur, salam “Halo, Ninutt”, kartu saldo menimpa hero, banner tagihan, pintasan ilustratif dan nav tambah menonjol |
| Tambah | Selector tanggal/akun tampak seperti kontrol browser; tombol simpan jauh di akhir form | SelectSheet dan DateField bertema, nominal mendapat panggung sendiri, tombol aksi tetap terlihat di safe area bawah |
| Flowt AI | Menu percakapan terlihat menumpuk di state tertentu; subjudul tidak menunjukkan model | Menu hanya muncul saat diminta; subjudul nama model; 4.5 gratis, 5.0/5.1 terkunci dan menawarkan Premium; ID akun/kategori diganti nama tampilan |
| Transaksi dan akun | Daftar serta nominal terasa generik; nama merchant panjang sulit dibaca | Kelompok transaksi dan ringkasan akun memakai header bermerek, baris berhierarki, Money tabular dan monogram |
| Budget dan laporan | Panel ringkasan serta grafik datar; filter native | Ringkasan berwarna merek dengan kontras semantik, grafik dan filter tanggal/akun kustom |
| Data demo | GoPay minus dan batas budget bernilai janggal | Saldo non-kredit non-negatif, budget dibulatkan ke Rp10.000, gaji Desember tetap ada; seed tetap deterministik |
| Kontrol dan copy | Input tanggal/select browser dan beberapa status mentah | Audit render DOM tidak menemukan kontrol native; teks AI dan tanggal/kategori tampil sebagai bahasa pengguna |

## State chat UX-3

`after/chat/` berisi layar kosong, menu terbuka, draf, transaksi tersimpan, ringkasan data, error, pesan panjang, kuota habis, pemilih model terkunci, ajakan Premium, serta pemilih model gratis dan Premium di 390px dan 1280px. Capture E2E menjaga menu tetap tertutup setelah membuka percakapan baru.

## Uji 5 detik

| Layar | Yang tampak pertama | Aksi utama yang terbaca |
|---|---|---|
| Home | Sapaan dan saldo lintas rekening | Pilih rekening atau buka pintasan; Tambah selalu satu ketukan |
| Tambah | Jenis transaksi dan nominal | Isi nominal, akun, kategori, lalu simpan dari bilah bawah |
| Chat | Sapaan Flowt AI dan saran tugas | Ketik pertanyaan; nama model aktif berada di komposer |
| Transaksi | Total harian dan transaksi terbaru | Cari/filter atau buka detail |
| Detail transaksi | Merchant, nominal, sumber akun | Ubah atau hapus dengan aksi terpisah |
| Akun | Nama rekening, jenis, saldo | Tambah rekening atau buka detail rekening |
| Budget | Sisa anggaran dan kategori yang perlu perhatian | Ubah total atau alokasi kategori |
| Pengeluaran | Periode, total, grafik tren | Ganti periode/akun atau buka rincian kategori |
| Laporan | Periode dan arus kas bersih | Ubah bulan/rentang dan akun |

Screenshot per rute dan state ada pada `after/screens/390/`; contact sheet utama ada di [`after-contact-sheet.png`](after-contact-sheet.png), dan state chat di [`chat-contact-sheet.png`](chat-contact-sheet.png).
