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

## Perbaikan UX-4

| Temuan | Perbaikan | Bukti |
|---|---|---|
| Flowt AI sebelumnya memakai panel inset, composer tidak menempel bawah, avatar robot, tanggal di gelembung, dan prefix jawaban template. | Chat dibuat full-screen `100dvh` dengan safe area dan visual viewport; pesan memakai pemisah tanggal, avatar Flowt, balasan sapaan natural, indikator mengetik yang menghormati reduced motion, menu chat, tombol ke pesan terbaru, dan composer tetap di bawah. Area pesan dapat difokuskan keyboard. `/add?tab=ai` juga full-screen. | `src/features/assistant/components/assistant-chat.tsx`, `src/features/assistant/mock-client.ts`, `after/chat/390x420.png`, audit Axe desktop |
| Picker desktop tidak mengikuti chip; ukuran sheet HP perlu menahan scroll internal. | Picker HP menjadi sheet 85dvh yang dapat ditutup dan mengunci body; desktop diposisikan dekat chip menggunakan ukuran aktual setelah dialog dibuka. Dialog menjebak fokus, pulih ke trigger, menyediakan status gratis/premium dan tautan Premium. Gate tier masih pratinjau klien; Fase 14/15 wajib validasi di server. | `src/features/assistant/components/model-picker.tsx`, `src/components/ui/responsive-dialog.tsx`, tes posisi E2E, `after/chat/model-picker-390.png`, `after/chat/model-picker-1280.png` |
| Tombol Home kontras rendah, tidak ada keluar cepat, ringkasan periode ganda, dan banner tagihan sesak. | Menambah headset, pengaturan, dan logout dengan label/target sentuh; dialog logout hanya menghapus sesi. Mempertahankan satu ringkasan dan memberi ruang ilustrasi banner. Logout mempertahankan data demo. | `src/features/home/components/home-screen.tsx`, `src/features/home/components/home-dashboard.tsx`, E2E Home/logout |
| Label nav Pengeluaran berpotensi terbaca sebagai logout pada lebar terkecil. | Nama aksesibel tetap “Pengeluaran”; teks visual dipendekkan menjadi “Biaya” di bawah 400px dan menjadi “Pengeluaran” pada lebar 400px ke atas. | `src/components/layout/bottom-nav.tsx` |
| Nominal budget terpotong dan status overbudget berulang; sisa harian kurang realistis. | Nominal dipecah menjadi baris terpakai/batas, status “Lewat” tampil sekali bersama nominal kelebihannya, dan sisa harian dibulatkan ke ribuan. Seed budget menambahkan gaji tanggal wajar tiap bulan dan menyeimbangkan Netflix ke Hiburan dengan harga paket realistis. | `src/features/budget/components/budget-dashboard.tsx`, `src/data/seed/demo.ts`, `src/data/seed/demo.test.ts` |
| Grafik Pengeluaran memotong tick dan tooltip memakai bulan ISO; bar tidak membedakan pilihan. | Memberi ruang sumbu Y, memformat bulan lokal, serta memakai primer untuk bulan terpilih dan tint untuk bulan lain. | `src/components/charts/expense-charts.tsx` |
| Filter transaksi tidak terbaca dan pencarian berulang; ikon kategori tidak konsisten. | Kontras selected chip diperjelas, pencarian memakai satu field dan filter, serta satu peta ikon kategori dipakai Home/Transaksi dengan ikon netral untuk kategori tanpa klasifikasi. | `src/components/ui/chip.tsx`, `src/features/transactions/`, `src/components/patterns/category-icon.tsx` |
| IBM Plex Sans tidak mendekati karakter geometris yang dicari; font mono tidak digunakan. | Memilih Plus Jakarta Sans melalui spesimen komponen nyata 390px; di-self-host lewat `next/font`, nominal memakai `tnum`, dan IBM Plex Mono dihapus. Tidak menyalin BCA Sans maupun aset/myBCA. | [`ADR 0005`](../../adr/0005-typography.md), `font-specimen.png`, `src/app/layout.tsx`, `src/styles/tokens.css` |
| Istilah “Weekly Recap” dan prefix analisis masih campur bahasa/terasa template. | Mengganti copy menjadi “Rekap mingguan”, memperbarui terjemahan model gratis, dan membuang prefix template dari respons mock/pengurai. | `src/components/illustrations/menu-illustration.tsx`, `src/i18n/`, `src/features/assistant/mock-client.ts` |

## Cakupan audit

Rute yang ditinjau mencakup Home, Tambah/manual/AI/upload, Transaksi, Akun, Budget, Pengeluaran, Laporan, Tagihan, Target, Pengaturan, Premium, Rekap, Bantuan, dan auth/onboarding. Screenshot sesudah tersedia di `after/390/`, `after/430/`, dan `after/chat/`; contact sheet sebelum/sesudah tersedia di `before-after-contact-sheet.png`. Audit final meliputi 315 pasangan route/viewport: nol overflow, clipping, target kecil, overlap, dan pelanggaran Axe; CLS maksimum 0,0492. Tidak menyalin aset, warna, logo, atau ikon myBCA; gambar owner hanya dipakai sebagai inspirasi kerapian dan hierarki.
