# ADR 0004: Parsing file transaksi lokal

- Status: diterima
- Tanggal: 2026-12-09

## Konteks

Fase 11 perlu membaca CSV dan Excel di browser tanpa mengirim isi file ke server. Versi lama SheetJS Community Edition pada registry npm publik tertinggal dari rilisan yang didistribusikan resmi.

## Keputusan

Gunakan SheetJS Community Edition 0.20.3 dari tarball resmi `https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz`, dipanggil melalui dynamic import hanya saat file Excel dipilih. CSV diparse lokal tanpa dependensi tambahan. PDF dan gambar memakai adapter demo sampai Fase 15.

Versi paket dilacak eksplisit di `package.json` dan lockfile; lisensinya Apache-2.0. Instalasi resmi dan penjelasan distribusi tercatat di [dokumentasi SheetJS](https://docs.sheetjs.com/docs/getting-started/installation/nodejs/).

## Konsekuensi

- Berkas CSV/Excel tidak perlu keluar dari browser untuk diparse.
- Chunk SheetJS baru dimuat ketika dibutuhkan, bukan pada layar awal.
- Upgrade paket perlu memeriksa kanal distribusi resmi dan mengulang tes fixture CSV/XLSX.
- Pembacaan PDF/gambar sungguhan menunggu integrasi Gemini Fase 15.
