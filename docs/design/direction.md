# Arsip arah visual Flowt — UX-1

> **Riwayat lama:** arah aktif kini UX-3 di [`ux3/direction-v3.md`](ux3/direction-v3.md). Keputusan UX-2 ada di [`ux2/direction-v2.md`](ux2/direction-v2.md); dokumen ini mempertahankan eksplorasi UX-1.

## Karakter

- **Produk:** pencatatan pribadi untuk melihat aliran uang, akun, dan rencana bulanan dengan jelas.
- **Karakter:** tenang, cermat, membumi.
- **Dunia:** buku kas berwarna gading, tinta hijau hutan, dan tanda kecil berwarna tanah untuk perubahan.
- **Momen visual:** ringkasan saldo Home dan grafik arus/pengeluaran; warna lebih kaya dipakai di sana karena membawa data.
- **Tanda khas:** penanda arus `+`/`−` mendampingi nominal, sementara satu indikator garis pendek berpindah pada carousel saldo Home; fill progres Budget meneruskan gerak garis yang sama.

## Kandidat arah

| Kandidat | Palet ringkas | Tipografi dan bentuk | Nuansa | Risiko |
|---|---|---|---|---|
| **Teras Arus (dipilih)** | Hutan `oklch(0.42 0.095 153)`, kertas `oklch(0.975 0.012 88)`, tanah `oklch(0.58 0.11 42)` | IBM Plex Sans + IBM Plex Mono; sudut 8/12/16/20px, garis tipis | Catatan kas yang rapi dan akrab; hijau menjadi aksi dan penanda arus | Bila hijau memenuhi seluruh bidang, layar terasa berat; dibatasi pada navigasi terpilih, tombol, serta visualisasi data |
| **Rimbun Editorial** | Lumut `oklch(0.46 0.085 132)`, kapur `oklch(0.96 0.018 105)`, bata `oklch(0.57 0.12 32)` | Source Sans 3 + IBM Plex Mono; radius 6/10/14/18px, bentuk tegas | Hangat dan seperti jurnal keuangan personal | Bisa terlalu rustic; jaga ikon tetap sederhana dan bukan ilustrasi dekoratif |
| **Teduh Terukur** | Pinus `oklch(0.40 0.08 166)`, abu sage `oklch(0.94 0.018 160)`, tembaga `oklch(0.62 0.10 58)` | Archivo + IBM Plex Mono; radius 8/12/16/20px, panel datar | Terukur, fokus pada data dan alur | Berisiko terasa seperti panel operasional; beri ruang dan hierarchy tanpa menambah kartu |

**Pilihan:** Teras Arus mengikuti preferensi hijau owner dan menjadikan angka sebagai fokus. Kertas hangat menjaga kontras dan memberi dasar netral, hijau hutan menandai tindakan, sementara tanah digunakan hemat untuk pengeluaran atau koreksi. Bentuk bersudut moderat mempertahankan rasa aplikasi pribadi tanpa pill di setiap kontrol.

Generator `ui-ux-pro-max` dijalankan untuk “personal finance mobile app”. Hasil mentah tersimpan di `docs/design/audit/ui-ux-pro-max-recommendation.md`. Generator menyarankan Glassmorphism, dasar gelap, font tulisan tangan Quicksand/Caveat, biru, dan CTA hijau. Arah itu tidak dipakai karena bertentangan dengan larangan owner (glassmorphism/warna biru), kebutuhan angka keuangan, dan preferensi hijau sebagai warna utama.

## Palet implementasi

Sumber nilai adalah OKLCH di `src/styles/tokens.css`; deklarasi hex tepat sebelum tiap nilai OKLCH merupakan fallback untuk browser lama. Primary baru hue 153°, sementara primary lama `#0058E0` sekitar 216°; selisih hue terpendek **63°**. Aksi utama hijau, bukan kuning. Netral hangat memakai chroma rendah. Pemasukan menggunakan tanda `+` dan hijau; pengeluaran tanda `−` dan terracotta. Grafik hanya memberi warna berbeda pada seri yang punya makna. Latar kategori ber-chroma rendah agar daftar tidak berubah menjadi kumpulan badge berwarna.

### Blok token alternatif

Alternatif Rimbun Editorial:

```css
--color-primary: oklch(0.46 0.085 132);
--color-canvas: oklch(0.96 0.018 105);
--color-accent: oklch(0.57 0.12 32);
```

Alternatif Teduh Terukur:

```css
--color-primary: oklch(0.40 0.08 166);
--color-canvas: oklch(0.94 0.018 160);
--color-accent: oklch(0.62 0.10 58);
```

## Tipografi, bentuk, dan gerak

- IBM Plex Sans untuk UI; IBM Plex Mono hanya untuk nominal/metadata numerik. Tersedia bobot 400, 500, dan 600; 600 dipakai selektif.
- Skala teks: 12 / 14 / 16 / 20 / 28 / 36px; angka memakai `tabular-nums` dan tidak dipaksa masuk bila lebar terbatas.
- Spasi kelipatan 4px; ritme utama 8 / 16 / 24 / 32px. Kartu tidak ditumpuk di kartu lain dan garis pemisah hanya dipakai saat membantu membaca.
- Empat radius utama 8 / 12 / 16 / 20px. Pill hanya untuk chip/status yang memang berbentuk pilihan. Dua bayangan netral dan lembut.
- Gerak mikro 120ms, standar 220ms, besar 400ms; animasi UI hanya `transform`/`opacity`. Daftar tidak beranimasi ulang saat render, dan `prefers-reduced-motion` menghapus gerak non-esensial.

## Tata letak

- Satu gutter halaman: 16px HP, 24px tablet/desktop; lebar konten maksimal 1200px. Fokus flow tanpa shell utama memakai ukuran maksimum 760px.
- HP mengutamakan satu kolom. Tablet mempertahankan karakter HP, memakai dua kolom hanya untuk kelompok data yang berpasangan. Desktop mempertahankan satu titik fokus dengan sidebar 256px dan grid maksimal dua kolom untuk panel pendukung.
- Area sentuh minimum 44px, navigasi utama tetap lima target, aksi tambah dapat dicapai sekali ketuk.
- Nama panjang dipotong dengan ellipsis saat ada ringkasan yang jelas; angka besar boleh membungkus atau turun ukuran melalui skala token, tidak terpotong.

## Batas visual

Tidak ada gradien warna, glow, glassmorphism, blob dekoratif, emoji ikon, badge warna tanpa arti, shadow tebal, animasi berulang, atau nilai warna/ukuran/radius/bayangan arbitrer pada komponen. Maksimal tiga warna berkroma tinggi pada satu layar; warna semantik selalu didampingi tanda atau label.
