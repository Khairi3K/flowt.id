# Design system Flowt

Status: arah UX-3 **Arus Zamrud** aktif; fondasi komponen UX-1/UX-2 tetap dipakai. Arah dan alternatif ada di [`ux3/direction-v3.md`](ux3/direction-v3.md), sementara `ux2/direction-v2.md` dan [`direction.md`](direction.md) adalah arsip keputusan sebelumnya. Token implementasi ada di `src/styles/tokens.css`.

## Arah

Flowt terasa **tenang, cermat, membumi**. UX-3 menambah kanvas merek hijau berpola alir, panel saldo berlapis, dan ikon vektor orisinal di atas permukaan putih/abu dingin. Terracotta tetap menjadi penanda pengeluaran. Nominal dan perubahan arus menjadi fokus utama.

## Warna dan kontras

Warna sumber ditulis dalam OKLCH di `tokens.css`; nilai hex tepat sebelum deklarasi OKLCH adalah fallback. Tabel berikut merangkum fallback hex yang digunakan saat ini.

| Peran | Token | Fallback |
|---|---|---|
| Merek | `brand-deep`, `brand-mid`, `brand-mint`, `brand-tint` | `#064E39`, `#08734E`, `#27A77A`, `#E2F4EB` |
| Aksi utama | `primary`, `primary-strong`, `on-primary` | `#08734E`, `#07563D`, `#FFFFFF` |
| Aksen | `accent`, `on-accent`, `brand-mark-detail` | `#C5F0D7`, `#153A2A`, `#A8D9BE` |
| Latar | `canvas`, `surface`, `surface-muted`, `surface-tint` | `#F2F6F5`, `#FFFFFF`, `#EDF3F0`, `#DCEFE5` |
| Teks | `ink`, `muted`, `line`, `border-input` | `#172820`, `#52616A`, `#D7E3DE`, `#7C8D91` |
| Semantik | `income`, `expense`, `warning`, `info` | token semantic di `tokens.css`; tanda arus selalu menyertai warna |
| Elevasi | `shadow-card`, `shadow-popover` | 1px halus, 8px popover |

Primary OKLCH memakai hue 157°. Biru pada foto inspirasi owner sekitar 207°; jarak primer Flowt sekitar 50°. Nilai biru lama `#0058E0` sekitar 216°; selisih hue terpendek 59°. CTA utama hijau. Pemasukan memakai tanda `+` dan hijau; pengeluaran memakai tanda `−` dan warna semantik hemat. Warna tidak menjadi satu-satunya pembeda. Warna kategori ber-chroma rendah agar tidak berubah menjadi deretan badge. Alternatif `leaf` dan `forest` tersedia di prototipe UX-3.

Laporan kontras UX-2 untuk ketiga tema ada di [`ux2/contrast.json`](ux2/contrast.json); pemeriksaan ulang token UX-3 disimpan di `ux3/contrast.json`. Laporan [`audit/contrast-tokens.json`](audit/contrast-tokens.json) adalah catatan palet UX-1.

## Tipografi, bentuk, dan ikon

- Plus Jakarta Sans dipakai untuk antarmuka dan nominal, dimuat mandiri saat build via `next/font`; uang memakai fitur angka tabular `tnum`. Keputusan dan perbandingan spesimen tercatat di [`0005-typography.md`](../adr/0005-typography.md).
- Skala teks: 12 / 14 / 16 / 20 / 28 / 36px. Display memakai `clamp()` supaya nilai panjang tetap muat pada layar sempit.
- Skala ruang dasar 4px. Ritme bagian 8 / 16 / 24 / 32px; tinggi baris daftar 56 atau 64px.
- Radius utama 8 / 12 / 16 / 20px. Lingkaran hanya untuk avatar, ikon, atau indikator kecil yang memang bundar. Elevasi terbatas pada bayangan kartu ringan dan popover.
- Ikon utilitas Lucide memakai grid 16 / 20 / 24px dan stroke seragam. Menu memakai 15 ilustrasi SVG React orisinal pada grid 46 × 46px; setiap aset diuji 1× dan 3×.
- Pola Flowt berupa 2–3 kurva statis dengan opasitas rendah, hanya pada hero/banner/empty state/onboarding. Gradien satu keluarga hijau, maksimal dua stop.

## Tata letak

`src/components/layout/page.tsx` menyediakan `Page` dan `Section`. Shell menerapkan gutter 16px di HP, 24px mulai tablet, lebar maksimal 1200px untuk halaman utama dan 760px untuk flow fokus. Padding bawah shell memberi ruang bagi navigasi dan safe area. `Section` menjaga jarak antarkelompok tetap sama.

- HP di bawah 640px: satu kolom dan bottom nav lima tujuan. Tombol “Tambah” hijau berbentuk persegi membulat dan tetap satu ketukan dari layar privat.
- Tablet 640–1023px: gutter lebih lebar, daftar kartu berpasangan bila lebarnya cukup.
- Desktop mulai 1024px: sidebar 256px, konten berlebar terbatas, panel pendamping maksimal dua kolom.
- Baris transaksi menyisakan ruang bagi nama satu baris dengan ellipsis dan nominal rata kanan. Isi lengkap tetap tersedia pada detail.
- Halaman memakai paling banyak dua lapis bingkai: halaman dan panel konten. Pemisah baris digunakan pada daftar panjang.
- Kontrol punya target sentuh minimum 44px. Fokus terlihat, input berlabel, dan semua halaman menghormati safe area.

Warna, jarak, radius, dan bayangan halaman tidak ditulis sebagai nilai arbitrer. Periksa computed styles bersama hasil `layout-audit.spec.ts`; pengecualian hanya lingkaran ikon/avatar dan nilai internal SVG/chart.

## Gerak dan state

- Tekan tombol/baris: skala singkat 80ms. Perubahan warna dasar 120ms.
- Progress memakai transform dan berlangsung maksimal 400ms saat pertama tampil atau nilainya berubah. Skeleton memakai satu sapuan netral lalu berhenti.
- Grafik tidak berulang dan menghormati reduced motion. Transisi yang bukan umpan balik aksi dibiarkan singkat atau statis agar navigasi tidak tertahan.
- `prefers-reduced-motion: reduce` mematikan animasi, transisi dipersingkat, dan scroll halus dinonaktifkan.
- Loading/error/empty menggunakan struktur dan bahasa yang konsisten. Empty state menunjukkan apa yang bisa dilakukan berikutnya.

## Copy dan komponen

Bahasa UI utama Bahasa Indonesia dengan kapitalisasi kalimat. Istilah yang dipakai konsisten: akun, transaksi, pengeluaran, pemasukan, budget, tagihan, target. Nada singkat dan santai-sopan; hindari klaim promosi.

Semua teks antarmuka harus memakai kamus i18n `id` dan `en`; teks inline yang dipertahankan dari komponen memakai `src/i18n/inline.ts`, dan kategori bawaan memakai ID stabil dengan nama terjemahan terpisah. Seluruh route produk utama mendukung kedua bahasa. `LocaleHydrator` membaca cookie `flowt-locale` sesudah hidrasi agar SSR tetap stabil, lalu memperbarui `<html lang>` dan merender ulang teks sesuai pilihan bahasa.

Logo institusi memakai aset lokal hanya bila lisensi per ikon tercatat dan disetujui; aset yang belum tersedia tetap memakai monogram. Lihat manifest `src/lib/institution-logo-manifest.json` dan aturan proses di `AGENTS.md` §9.

`src/components/ui/` memuat kontrol dasar tanpa logika bisnis. `src/components/patterns/` memuat Money, AmountInput, PageHeader, baris daftar, grafik ringkas, pilihan periode, dan empty state. `/dev/components` memperlihatkan varian komponen, ritme jarak, tinggi baris, serta umpan balik gerak.

## Audit visual

- Inventaris route dan komponen: [`audit/routes.md`](audit/routes.md).
- Audit temuan: [`audit/audit-report.md`](audit/audit-report.md).
- Capture awal dan akhir: `audit/before/` dan `audit/after/`.
- Pasangan utama: [`audit/before-after.md`](audit/before-after.md) dan [`audit/after-contact-sheet.png`](audit/after-contact-sheet.png).
- Alternatif generator desain mentah disimpan di `audit/ui-ux-pro-max-recommendation.md`; pilihannya tidak menimpa preferensi hijau atau batas visual Flowt.

## Flowt Bisnis

Flowt Bisnis memakai token, tipografi, shell, kontrol, radius, dan hierarki elevasi yang sama. Konteks usaha ditunjukkan oleh label workspace yang selalu tampil, nama usaha pada ringkasan, susunan tindakan akuntansi, dan empat KPI maksimum sebelum konten lanjutan; tidak ada palet `--biz-*` tambahan.

Galeri hasil BIZ-1 tersimpan di `screens/biz/coverage/`: 20 route memiliki screenshot 390px; Home, penjualan, faktur baru, kas, laporan, jurnal, owner-flow, dan pindah transaksi juga dicapture pada 360/768/1280px. Route coverage lulus pemeriksaan axe untuk dampak critical/serious dan pemeriksaan overflow pada lebar tersebut. Route baru tidak memiliki screenshot “before” karena belum tersedia sebelum BIZ-1.
