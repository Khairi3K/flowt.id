# Temuan dan bukti BIZ-4

| ID | Temuan | Status | Bukti |
|---|---|---|---|
| C1 | Lingkup izin harus terlihat sebelum pengguna menghubungkan workbook. | Fixed | Empat langkah koneksi dan pilihan Hanya baca / Baca dan tulis dengan persetujuan; `screens/connect-04-permission-id-390.png`. |
| C2 | Perubahan finansial memerlukan tinjauan dan persetujuan eksplisit. | Fixed | DiffCard, ringkasan tujuan, dialog perubahan izin, lalu tombol Terapkan; E2E BIZ-4. |
| C3 | Sel terisi tidak boleh tertimpa secara bawaan. | Fixed | Sakelar Timpa mati secara default; nilai bertanda peringatan dan aksi menghitung sel kosong. |
| C4 | Angka harus dapat ditelusuri ke buku atau sel sumber. | Fixed | SourceChip membuka jurnal atau pratinjau grid; tes alur E2E dan `SheetPreview` bernama ARIA. |
| C5 | Perubahan harus bisa diurungkan dan tercatat. | Fixed | Kartu hasil menyediakan Urungkan dan aktivitas tersimpan dalam state Copilot. |
| C6 | Status sinkron harus jujur dan dapat dibedakan. | Fixed | Status fixture eksplisit: baru, berjalan, lama, perhatian, terputus, izin berakhir, konflik; gallery dev. |
| C7 | Grid lengkap hanya dibuka saat diminta. | Fixed | Jawaban tetap ringkas; SheetPreview muncul di dialog pratinjau; E2E memeriksa grid dan navigasi panah. |
| C8 | Bahasa UI menggunakan istilah awam dan mendukung dua bahasa. | Fixed | Kamus `id`/`en`, label English diuji; tidak ada OAuth/API di UI. |
| C9 | Pengguna bisa memulai tautan dari chat maupun data Business. | Fixed | LinkCard di chat; `LinkToSheetButton` di laporan, grup/baris COA, dan ringkasan penjualan/pembelian. |
| C10 | Integrasi dan data workspace contoh di prompt berbeda dari repo aktif. | Fixed | Mengikuti seed 12 akun dan workspace yang ada; keputusan di `decisions.md`; seluruh koneksi tetap lokal. |

Fixture hanya mendukung tiga workbook dan tidak mengakses penyedia eksternal. Integrasi, autentikasi penyedia, sinkronisasi sungguhan, dan audit server menunggu fase backend tersendiri.
