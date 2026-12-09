# ADR 0005 — Tipografi antarmuka Plus Jakarta Sans

- Status: diterima untuk UX-4.
- Tanggal: 9 Desember 2026.

## Konteks

Flowt perlu tipografi geometris dengan angka nominal rapi. BCA Sans yang tampak pada gambar referensi adalah font milik BCA dan tidak digunakan atau diekstrak. Plus Jakarta Sans, Manrope, DM Sans, dan IBM Plex Sans dibandingkan pada spesimen komponen nyata 390 px: nominal besar, label, judul, tombol, baris transaksi, dan nav bawah. Bukti spesimen: [`../design/ux4/font-specimen.png`](../design/ux4/font-specimen.png).

## Keputusan

Pilih **Plus Jakarta Sans** untuk antarmuka dan nominal. Pada ukuran layar referensi, proporsi geometris dan bentuk angka paling dekat dengan nuansa modern yang dicari, tetapi tetap terasa milik Flowt. Manrope terasa lebih lebar dan lembut; DM Sans lebih ringkas dan netral; IBM Plex Sans terasa lebih editorial/teknis. Warna, logo, ikon, komposisi, dan aset BCA tetap tidak dipakai.

Font dimuat lewat `next/font/google`: Next mengunduh font saat build dan menyajikannya dari aset aplikasi, sehingga browser tidak meminta font ke CDN saat runtime. Loader berasal dari Next.js 16.5.1; keluarga Google Fonts tidak punya versi paket semver terpisah dan tidak ada paket font tambahan yang dipasang. Plus Jakarta Sans didistribusikan di bawah SIL Open Font License 1.1. Font-family dipetakan melalui token `--font-flowt`; IBM Plex Mono dihapus karena tidak dipakai.

## Angka dan ukuran

Plus Jakarta Sans menyediakan bentuk digit tabular; UI tetap menetapkan `font-variant-numeric: tabular-nums` dan `font-feature-settings: "tnum" 1` pada nominal agar lebar digit konsisten. Skala ukuran/line-height tetap di token; nominal besar mempertahankan tracking rapat yang sudah ditetapkan untuk kelas `.font-money`. Layout diuji ulang di lebar 320–1920 px.

## Batas

Hasil font pairing adalah inspeksi spesimen, bukan studi persepsi pengguna. Keyboard, safe area dan gestur Back tetap perlu dicek pemilik di HP fisik. Gambar myBCA hanya dipakai untuk membandingkan kerapian dan proporsi tipografi.
