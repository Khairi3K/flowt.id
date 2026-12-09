# Design system Flowt

Status: pass visual UX-1, diimplementasikan pada Fase 0–11. Arah, keputusan, dan dua alternatif palet ada di [`direction.md`](direction.md). Screenshot di `reference/` dipakai untuk mencatat fitur dan alur. Source visual Flowt adalah dokumen arah ini dan token di `src/styles/tokens.css`.

## Arah

Flowt terasa **tenang, cermat, membumi**. Dasarnya seperti kertas gading dengan tinta hijau hutan; terracotta menjadi tanda pengeluaran. Nominal dan perubahan arus menjadi fokus utama. Detail aliran muncul hemat pada navigasi, grafik, dan progres.

## Warna dan kontras

Warna sumber ditulis dalam OKLCH di `tokens.css`; nilai hex tepat sebelum deklarasi OKLCH adalah fallback. Tabel berikut merangkum fallback hex yang digunakan saat ini.

| Peran | Token | Fallback |
|---|---|---|
| Aksi utama | `primary`, `primary-strong`, `on-primary` | `#175C33`, `#104324`, `#FFFFFF` |
| Aksen sage | `accent`, `on-accent` | `#B9DDB6`, `#1B3824` |
| Latar | `canvas`, `surface`, `surface-muted`, `surface-tint` | `#FAF8F2`, `#FEFDFA`, `#F3F0E7`, `#D5ECD9` |
| Teks | `ink`, `muted`, `line`, `border-input` | `#19251C`, `#57645A`, `#D6DDD6`, `#849086` |
| Semantik | `income`, `expense`, `warning`, `info` | `#1C5130`, `#953922`, `#73480D`, `#255938` |
| Elevasi | `shadow-card`, `shadow-popover` | 1px halus, 8px popover |

Primary OKLCH memakai hue 153°. Nilai biru lama `#0058E0` sekitar 216°; selisih hue terpendek 63°. CTA utama hijau. Pemasukan memakai tanda `+` dan hijau, pengeluaran memakai `−` dan terracotta. Warna tidak menjadi satu-satunya pembeda. Warna kategori ber-chroma rendah agar tidak berubah menjadi deretan badge.

Laporan kontras seluruh pasangan teks/latar yang dipakai tersedia di [`audit/contrast-tokens.json`](audit/contrast-tokens.json); pemeriksaan dengan `contrast.py` menghasilkan 33 pasangan lulus WCAG AA. Setiap komponen baru memakai token semantik yang sama.

## Tipografi, bentuk, dan ikon

- IBM Plex Sans dipakai untuk antarmuka; IBM Plex Mono untuk nominal. Kedua keluarga dimuat lewat `next/font`, angka nominal tabular.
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
