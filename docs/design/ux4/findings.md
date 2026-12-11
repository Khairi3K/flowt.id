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

Rute yang ditinjau mencakup Home, Tambah/manual/AI/upload, Transaksi, Akun, Budget, Pengeluaran, Laporan, Tagihan, Target, Pengaturan, Premium, Rekap, Bantuan, dan auth/onboarding. Matriks terbaru mencatat `before/` dan `after/` pada 35 route, empat lebar, dan dua locale; audit layout baru masih berjalan. Aset aplikasi pembanding tidak disalin.


## Ledger UX-4 untuk permintaan terbaru

Status `Open` berarti bukti belum cukup atau perbaikan lintas layar belum selesai. Entri ini menjaga temuan tetap terlihat; UX-4 tidak dapat dinyatakan selesai selama masih ada `Open`.

| ID | Status | Commit | Bukti | Catatan |
|---|---|---|---|
| B1 | Fixed | `cbd9093` | `tests/e2e/ux4-category.spec.ts`, `evidence/390/category-picker.png` | Default 32 pengeluaran + 10 pemasukan tersedia, dikelompokkan, dicari, dan dimigrasikan. |
| B2 | Fixed | `16bbf3c` | `src/features/transactions/components/manual-transaction-form.test.tsx` | Kesalahan kategori tidak tampil sebelum submit/interaksi. |
| B3 | Fixed | `16bbf3c` | `tests/e2e/ux4-data-consistency.spec.ts` | Jumlah akun Home dan opsi form dibandingkan ke data repository yang sama. |
| B4 | Fixed | `16bbf3c` | `src/features/budget/components/budget-dashboard.tsx`, `tests/e2e/budget.spec.ts` | Budget kosong memakai state kosong; nilai demo aktif hanya untuk profil demo. |
| B5 | Fixed | `16bbf3c` | `tests/e2e/ux4-assistant.spec.ts`, `evidence/390/assistant-empty.png` | Glyph Flowt berupa garis alir 1/2/3 tingkat. |
| B6 | Fixed | `16bbf3c` | `tests/e2e/ux4-assistant.spec.ts` | Tombol kirim berada di dalam composer pada viewport HP. |
| B7 | Fixed | `16bbf3c` | `public/icons/flowt.svg`, `src/components/illustrations/flowt-mark.tsx` | Ujung warna karat dihapus; ikon PWA dibangkitkan ulang. |
| B8 | Fixed | `16bbf3c` | `docs/design/audit/audit-report.json` (380 pasangan) | Seluruh route diperiksa pada 10 viewport; tidak ada clipping, overflow, atau jarak di luar skala setelah margin auto-center dikecualikan. |
| B9 | Fixed | `16bbf3c` | `tests/e2e/ux4-transactions.spec.ts` | Pencarian/filter satu baris dan CTA duplikat di header dihapus. |
| B10 | Fixed | `16bbf3c` | `tests/e2e/budget.spec.ts` | Nilai terpakai dan batas pada Budget tanpa kategori sejajar, diuji lewat posisi kolom serta alur penghapusan alokasi. |
| B11 | Fixed | `16bbf3c` | `tests/e2e/ux4-transactions.spec.ts` | Tombol tengah 56px, label berada sejajar dengan item navigasi. |
| B12 | Fixed | `16bbf3c` | `src/features/transactions/components/transaction-list-page.tsx`, `evidence/390/home-navigation.png` | Empty state transaksi menggunakan komponen ilustrasi dan aksi. |
| B13 | Fixed | `16bbf3c` | `tests/e2e/ux4-assistant.spec.ts`, `evidence/390/assistant-empty.png` | Chat kosong mempunyai susunan kartu kemampuan 2?2. |
| V1 | Open | ? | `after/390/home.png`, `evidence/390/home-navigation.png` | Hijau gelap masih dominan di hero/navigasi; direction baru belum dibandingkan pada layar nyata. |
| V2 | Fixed | `16bbf3c` | `src/components/layout/app-shell.tsx` | Brand topbar yang menduplikasi judul halaman dihapus. |
| V3 | Open | ? | `screens.md`, belum ada audit rubric final | Hierarki dan ukuran judul belum diseragamkan lintas route. |
| V4 | Open | ? | Belum ada audit semua layar | Ragam elevasi/permukaan belum ditinjau pada tiap layar utama. |
| V5 | Fixed | `16bbf3c` | `src/components/illustrations/menu-illustration.tsx` | Ilustrasi EKG diganti visual arus batang. |
| V6 | Fixed | `16bbf3c` | `src/features/home/components/home-screen.tsx`, `tests/e2e/ux4-data-consistency.spec.ts` | Label akun/semua mata uang diperjelas, tanpa pil jumlah rekening ambigu. |
| V7 | Fixed | `16bbf3c` | `src/data/seed/categories.ts`, `src/components/patterns/category-icon.tsx` | ID kategori stabil, ikon kategori bermakna, dan kategori lain bukan ikon titik tiga. |
| V8 | Open | ? | `screens.md`, `rubric.md` | Beberapa layar sudah punya EmptyState, tetapi audit dan ilustrasi pada seluruh empty state belum dilakukan. |
| V9 | Fixed | `16bbf3c` | `tests/e2e/ux4-assistant.spec.ts` | Catatan privasi dan kuota diringkas dalam satu baris komposer. |
| V10 | Open | ? | `direction-v4.md` | Garis alir belum diterapkan/ditinjau merata pada layar dalam. |
