# UX-4 — temuan sebelum perbaikan

Tangkapan kondisi awal: `before/390/` dan `before/430/`. Diperiksa pada 9 Desember 2026, dengan sesi demo dan data deterministik. Catatan berikut ditulis sebelum perubahan UI.

## Flowt AI

| Temuan | Bukti / lokasi | Arah perbaikan |
|---|---|---|
| Header tampil sebagai kartu hijau inset dengan margin dan sudut membulat; bukan header layar penuh. | `before/390/assistant.png`; `src/features/assistant/components/assistant-chat.tsx` | Jadikan header full-bleed dan samakan tinggi dengan header produk. |
| Isi percakapan tidak mengisi ruang vertikal; composer berada di tengah layar dan ruang besar kosong tersisa di bawahnya. | `before/390/assistant.png`; komposisi `AssistantChat` | Pakai kolom 100dvh, pesan `flex-1 min-h-0`, composer di bawah dengan safe-area. |
| Picker model berdesakan dan kontrol scroll/fokus perlu diperiksa per viewport. | Capture UX-3 `after/chat/model-picker-*`; komponen chat | Rapikan sebagai sheet HP dan popover layar lebar; fokus, lock scroll, Escape, klik luar, dan pemulihan fokus. |
| Label tanggal/templat dan avatar perlu ditinjau pada percakapan; adapter menyertakan prefix analisis. | `src/features/assistant/mock-client.ts`, `src/i18n/id.ts` | Hapus prefix templat dan beri pemisah tanggal/identitas Flowt yang konsisten. |

## Home dan navigasi

| Temuan | Bukti / lokasi | Arah perbaikan |
|---|---|---|
| Dua ikon bantuan/pengaturan di hero nyaris tak terlihat dan tidak menyediakan keluar cepat. | `before/390/home.png`; `src/features/home/components/home-screen.tsx` | Tampilkan bantuan, pengaturan, dan keluar dengan kontras, target sentuh, label, tooltip, serta konfirmasi logout. |
| Banner tagihan memotong teks di sisi kanan dan bersinggungan dengan ilustrasi. | `before/390/home.png` | Beri kolom teks ruang aman; dekorasi tidak menutupi copy. |
| Pemasukan dan pengeluaran tampil di kartu saldo dan juga bagian daftar akun. | `src/features/home/components/home-screen.tsx` | Pertahankan satu ringkasan periode. |
| Label navigasi “Keluar” dapat terbaca sebagai aksi logout. | `before/390/home.png`; `src/components/layout/bottom-nav.tsx` | Ganti dengan “Pengeluaran”; cek lebar 320/360 px dan perbarui tes. |

## Layar data

| Temuan | Bukti / lokasi | Arah perbaikan |
|---|---|---|
| Nominal tiap alokasi budget terpotong (“dari Rp…”). Status lewat budget diulang dalam persen, nominal, dan lencana. | `before/390/budget.png`; `src/features/budget/components/budget-dashboard.tsx` | Susun nominal dua baris/kolom; tampilkan satu status dan satu angka. |
| Budget demo memiliki total dan sisa harian yang tidak bulat. | seed budget | Bulatkan total di seed dan pastikan jumlah alokasi konsisten. |
| Label chip filter transaksi terpilih nyaris kosong karena kontras foreground/background. | `before/390/transactions.png`; `src/features/transactions/` | Tetapkan pasangan warna yang terbaca untuk default, selected, focus, disabled. |
| Pencarian transaksi menyediakan input, tombol cari terpisah, dan tombol filter. | `before/390/transactions.png` | Gabungkan aksi cari ke satu field; sisakan tombol filter. |
| Ikon merchant/kategori belum satu pemetaan bersama; “Tanpa kategori” kurang bermakna. | daftar transaksi dan Home; komponen row terkait | Gunakan satu pemetaan ikon kategori dan ikon netral eksplisit. |
| Grafik Pengeluaran sempat tertangkap sebagai skeleton pada jeda screenshot awal. | capture pertama 390; `src/features/expenses/` | Tunggu data grafis stabil saat capture; audit ulang sumbu, tooltip dan warna pada grafik aktif. |
| Tooltip tren perlu memakai nama bulan lokal, bukan kode YYYY-MM; ruang tooltip harus menjaga batang tetap terbaca. | chart tren Pengeluaran | Format “September 2026”, posisikan tooltip agar tidak menutupi batang aktif. |

## Tipografi, bahasa, dan isi demo

| Temuan | Bukti / lokasi | Arah perbaikan |
|---|---|---|
| Antarmuka masih memakai IBM Plex Sans; perlu perbandingan visual font dengan komponen nyata tanpa menyalin BCA Sans. | `src/app/layout.tsx`, `src/styles/tokens.css` | Uji Plus Jakarta Sans, Manrope, DM Sans, IBM Plex Sans; pilih dan dokumentasikan lisensi, metrik, angka tabular. |
| Copy “Weekly Recap” dan sebagian istilah navigasi/pintasan masih berbahasa Inggris. | `src/components/illustrations/menu-illustration.tsx`, layar produk | Audit copy pada semua route dan gunakan Bahasa Indonesia. |
| Seed tidak memiliki gaji pada setiap bulan; Netflix bernilai Rp424.000 di kategori “Lainnya”. | `src/data/seed/` | Tambah gaji bulanan deterministik; nominal Netflix wajar dan kategori Hiburan/Langganan. |

## Cakupan audit

Rute yang ditinjau mencakup Home, Tambah/manual/AI/upload, Transaksi, Akun, Budget, Pengeluaran, Laporan, Tagihan, Target, Pengaturan, Premium, Rekap, Bantuan, dan auth/onboarding. Screenshot sesudah dan audit 320–1920 px akan dibuat setelah perbaikan. Tidak menyalin aset, warna, logo, atau ikon myBCA; gambar owner hanya dipakai sebagai inspirasi kerapian dan hierarki.
