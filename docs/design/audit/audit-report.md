# UX-1 audit visual

Audit memakai tanggal tetap 9 Desember 2026. Folder baseline memuat 167 PNG (166 hasil capture awal dan satu detail akun dari rekaman Fase 6); folder akhir memuat 178 PNG dari variasi route, viewport, dan state. Cakupannya termasuk state kosong, demo, nominal ekstrem, saldo tersembunyi, loading, reduced motion, dialog kategori, not-found, dan layar dengan `lang="en"`. Semua screenshot utama memakai viewport 390×844.

## Temuan dan tingkat

| Route | Viewport | Temuan baseline | Tingkat | Akar masalah | Perbaikan |
|---|---|---|---|---|---|
| `/accounts` | 360×740 | 1 pasangan route/viewport overflow horizontal | Tinggi | Gutter dan lebar isi tidak punya satu aturan lintas halaman | Komponen `Page`/`Section`, `min-w-0` pada kolom fleksibel, dan gutter shell bersama |
| 16 route | 360×740 | 19 elemen keluar dari batas viewport | Sedang | Tautan/kolom di kontainer fleksibel tidak konsisten menyusut | Batas lebar bersama, pemotongan satu baris, serta tinjauan bounds per route |
| 39 pasangan route/viewport | 360–1280px | 118 kandidat teks terpotong | Sedang | Detektor baseline ikut menghitung wrapper list/nav yang memang membatasi isi | Detektor akhir mengecualikan overflow yang disengaja, `sr-only`, dan elemen SVG; nama ringkasan memakai ellipsis, isi tersedia di detail |
| 36 pasangan route/viewport | 360–1280px | 91 target sentuh di bawah 44px | Sedang | Tinggi kontrol/input dan tautan tidak seragam | Ukuran kontrol minimum 44px, tautan inline paragraf dikecualikan secara eksplisit |
| Lintas layar | Semua | Hierarki warna, jarak, dan bentuk tidak memiliki satu arah visual yang konsisten | Rendah | Token lama memakai biru/kuning dan komposisi komponen berbeda-beda | Arah Teras Arus, token semantik, pola komponen dan layout bersama |

Temuan baseline dikelompokkan menjadi **1 kelompok tinggi, 3 sedang, dan 1 rendah**. Kelompok teks terpotong adalah kandidat konservatif: pemeriksaan baseline juga menangkap wrapper list dan nav yang memotong overflow dengan sengaja.

Angka baseline merupakan keluaran audit awal 100 pasangan route/viewport privat. Daftar `outside`, `clipped`, dan target adalah hitungan kandidat elemen; khusus hitungan teks, skrip baseline menandai wrapper `li`, `ul`, dan `nav` yang memotong isinya dengan sengaja. Karena penyaringan detektor diperbaiki setelah baseline, hitungan kandidat itu tidak bisa dibaca sebagai jumlah bug nyata atau dibandingkan satu-banding-satu dengan hasil akhir.

## Lima akar masalah utama

1. **Aturan lebar halaman tersebar.** Satu `Page` kini menentukan gutter 16px di HP, 24px di layar lebar, lebar konten, dan ruang bawah untuk navigasi.
2. **Kolom panjang tidak selalu bisa menyusut.** `min-w-0`, ellipsis, serta lebar maksimum membuat nama akun/merchant dan nominal tetap di barisnya.
3. **Target kontrol tidak seragam.** Button, input, tautan aksi, dan navigasi menggunakan tinggi minimum yang sama; fokus keyboard tetap terlihat.
4. **Token visual tidak terkendali.** Skala warna, tipografi, jarak, radius, elevasi, dan gerak dipusatkan di `tokens.css`; `pnpm design:check` menjaga agar nilai arbitrer tidak masuk lagi.
5. **Navigasi dan hierarki belum punya bahasa Flowt sendiri.** Palet hijau hutan dan kertas hangat, angka IBM Plex Mono, indikator aliran, satu CTA per tampilan, dan sidebar desktop menyatukan komposisi tanpa meniru layout referensi.

## Hasil audit akhir

`layout-audit.spec.ts` mencakup 34 route (26 privat, 7 publik, 1 not-found) pada 360×740, 390×844, 768×1024, dan 1280×800: **136 pasangan**. Semua jumlah berikut nol: overflow horizontal, elemen yang keluar viewport, teks terpotong yang tidak disengaja, target sentuh kecil, overlap fixed/sticky, konten tertutup navigasi, temuan axe, dan nilai computed style di luar skala token. Baseline tidak menyimpan klasifikasi computed style terhadap skala token, jadi angka sebelum untuk kategori itu **tidak diukur**.

| Metrik | Baseline | UX-1 akhir |
|---|---:|---:|
| Overflow horizontal | 1 pasangan / 100 | 0 / 136 |
| Kandidat elemen di luar viewport | 19 | 0 |
| Kandidat teks terpotong | 118 | 0 |
| Target sentuh kecil | 91 | 0 |
| Nilai computed style di luar token | Tidak diukur | 0 |
| Overlap navigasi / fixed | Tidak diukur | 0 |
| Temuan axe | 0 | 0 |
| CLS maksimum | 0,02266 | 0,02435 |

Kontras 33 pasangan warna mendapatkan **0 kegagalan AA**; rasio terendah 5,46:1 untuk teks muted di latar netral. Reduced motion menghilangkan shimmer skeleton, gerak progress, animasi chart, transisi dan scroll halus. [Uji Home pada CPU 4x](./performance-4x.json) mencatat 2 long task (120 ms dan 107 ms), keduanya di bawah ambang 200 ms. Lighthouse CLI tidak tersedia di lingkungan ini.

## Pemeriksaan jarak dari referensi

Primary baru menggunakan hue OKLCH 153°, dibanding primary biru lama `#0058E0` sekitar 216°; selisih hue terpendek **63°**. Sembilan layar yang memiliki pasangan fitur di referensi semuanya dinilai `different` oleh `imgdiff.py`.

| Layar | Skor layout | Verdict |
|---|---:|---|
| Onboarding | 8,7 | different |
| Pengeluaran | 8,8 | different |
| Budget | 20,6 | different |
| Home | 17,5 | different |
| Tambah manual | 24,5 | different |
| Tambah akun | 16,5 | different |
| Flowt AI | 19,3 | different |
| Upload | 29,4 | different |
| Laporan | 20,0 | different |

Sweep brand seluruh repo bersih setelah istilah deskripsi proyek dan disclaimer dibuat netral; tidak ada nama atau warna merek yang tersisa.

## Review visual dan sisa polish

Layar utama sudah memakai satu gutter, ritme jarak yang sama, hierarki angka dan label yang jelas, serta komposisi HP dan desktop yang berbeda sesuai lebarnya. Semua halaman fitur nyata mendapat pembaruan; route `PageStub` mengikuti shell dan token baru. Galeri `/dev/components` menampilkan komponen, state, ritme jarak, serta contoh gerak.

Laporan, Budget, dan Upload tetap lebih tinggi daripada crop referensi karena kontennya menggabungkan filter, ringkasan, grafik, rincian, serta shell aplikasi. Itu perbedaan komposisi yang disengaja, bukan overflow. Laporan pada HP paling padat; pemangkasan konten bisa dipertimbangkan jika data nyata menunjukkan pengguna perlu lebih cepat mencapai rincian bawah.

Screenshot `lang="en"` mengubah atribut bahasa dokumen saja. Dictionary `id`/`en` tersedia, tetapi pemilihan locale belum diterapkan konsisten di seluruh UI; pengujian itu belum membuktikan terjemahan layar penuh. Aksesibilitas, kontras, dan layout tetap diaudit pada Bahasa Indonesia.
