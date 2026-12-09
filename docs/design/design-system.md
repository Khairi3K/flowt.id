# Design system Flowt

Status: arah UX-2 aktif; fondasi komponen UX-1 tetap dipakai. Pilihan dan alternatif warna ada di [`ux2/direction-v2.md`](ux2/direction-v2.md), sementara [`direction.md`](direction.md) menjadi arsip arah sebelumnya. Token implementasi ada di `src/styles/tokens.css`.

## Arah

Flowt terasa **tenang, cermat, membumi**. UX-2 memilih putih dan abu dingin dengan hijau bank yang lebih tegas; terracotta menjadi penanda pengeluaran yang hemat. Nominal dan perubahan arus menjadi fokus utama. Detail aliran muncul pada navigasi, grafik, dan progres.

## Warna dan kontras

Warna sumber ditulis dalam OKLCH di `tokens.css`; nilai hex tepat sebelum deklarasi OKLCH adalah fallback. Tabel berikut merangkum fallback hex yang digunakan saat ini.

| Peran | Token | Fallback |
|---|---|---|
| Aksi utama | `primary`, `primary-strong`, `on-primary` | `#126B49`, `#0E563A`, `#FFFFFF` |
| Aksen | `accent`, `on-accent` | `#B8E7CD`, `#153A2A` |
| Latar | `canvas`, `surface`, `surface-muted`, `surface-tint` | `#F3F6F7`, `#FFFFFF`, `#EDF1F3`, `#DCEFE5` |
| Teks | `ink`, `muted`, `line`, `border-input` | `#172820`, `#52616A`, `#D7E0E2`, `#7C8D91` |
| Semantik | `income`, `expense`, `warning`, `info` | token semantic di `tokens.css`; tanda arus selalu menyertai warna |
| Elevasi | `shadow-card`, `shadow-popover` | 1px halus, 8px popover |

Primary OKLCH memakai hue 157°. Nilai biru lama `#0058E0` sekitar 216°; selisih hue terpendek 59°. CTA utama hijau. Pemasukan memakai tanda `+` dan hijau; pengeluaran memakai tanda `−` dan warna semantik hemat. Warna tidak menjadi satu-satunya pembeda. Warna kategori ber-chroma rendah agar tidak berubah menjadi deretan badge. Token cobalt dan graphite tersedia sebagai alternatif tema di prototipe UX-2.

Laporan kontras UX-2 untuk ketiga tema ada di [`ux2/contrast.json`](ux2/contrast.json); `contrast.py` memeriksa 24 pasangan tanpa kegagalan WCAG AA. Laporan [`audit/contrast-tokens.json`](audit/contrast-tokens.json) adalah catatan palet UX-1.

## Tipografi, bentuk, dan ikon

- IBM Plex Sans dipakai untuk antarmuka dan nominal; uang memakai angka tabular. IBM Plex Mono tersedia untuk konteks teknis, bukan nominal.
- Skala teks: 12 / 14 / 16 / 20 / 28 / 36px. Display memakai `clamp()` supaya nilai panjang tetap muat pada layar sempit.
- Skala ruang dasar 4px. Ritme bagian 8 / 16 / 24 / 32px; tinggi baris daftar 56 atau 64px.
- Radius utama 8 / 12 / 16 / 20px. Lingkaran hanya untuk avatar, ikon, atau indikator kecil yang memang bundar. Elevasi terbatas pada bayangan kartu ringan dan popover.
- Ikon lucide memakai grid 16 / 20 / 24px dan stroke seragam. Ikon dekoratif tidak menjadi label.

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
- `prefers-reduced-motion: reduce` mematikan shimmer, animasi progress, transisi, dan scroll halus.
- Loading/error/empty menggunakan struktur dan bahasa yang konsisten. Empty state menunjukkan apa yang bisa dilakukan berikutnya.

## Copy dan komponen

Bahasa UI utama Bahasa Indonesia dengan kapitalisasi kalimat. Istilah yang dipakai konsisten: akun, transaksi, pengeluaran, pemasukan, budget, tagihan, target. Nada singkat dan santai-sopan; hindari klaim promosi.

`src/components/ui/` memuat kontrol dasar tanpa logika bisnis. `src/components/patterns/` memuat Money, AmountInput, PageHeader, baris daftar, grafik ringkas, pilihan periode, dan empty state. `/dev/components` memperlihatkan varian komponen, ritme jarak, tinggi baris, serta umpan balik gerak.

## Audit visual

- Inventaris route dan komponen: [`audit/routes.md`](audit/routes.md).
- Audit temuan: [`audit/audit-report.md`](audit/audit-report.md).
- Capture awal dan akhir: `audit/before/` dan `audit/after/`.
- Pasangan utama: [`audit/before-after.md`](audit/before-after.md) dan [`audit/after-contact-sheet.png`](audit/after-contact-sheet.png).
- Alternatif generator desain mentah disimpan di `audit/ui-ux-pro-max-recommendation.md`; pilihannya tidak menimpa preferensi hijau atau batas visual Flowt.
