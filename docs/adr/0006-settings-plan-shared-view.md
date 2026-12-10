# ADR 0006: Pengaturan lokal, paket, dan Tampilan Bersama

- Status: diterima untuk Fase 12 frontend
- Tanggal: 2026-12-10

## Keputusan

- `UserSettings` divalidasi satu schema Zod dan disimpan melalui repository lokal pada key berversi. Hook TanStack Query menjadi jalur baca/tulis UI.
- `src/domain/plan.ts` menjadi sumber batas fitur. Harga Premium tetap placeholder dan perubahan paket hanya memperbarui `profile.plan` di repository lokal.
- Shared View memakai repository lokal terpisah dan `SharedLink` bertoken acak. `filterSharedData` membuat subset akun dan transaksi sebelum data dirender; halaman penerima tidak memiliki kontrol mutasi.
- Rekap mingguan menghitung tanggal kalender Jakarta, mengecualikan transfer, mengonversi transaksi dengan tabel kurs, dan membatasi arsip lewat aturan paket.

## Konsekuensi dan batas

- Pembayaran dan entitlement belum nyata. Server Fase 14 harus memverifikasi paket dan kuota, bukan mempercayai status klien.
- Token Shared View lokal tidak menyediakan otorisasi, expiry, atau pencabutan lintas perangkat. Jangan bagikan keuangan nyata sebelum Fase 14 menambahkan token server, kedaluwarsa, dan pemeriksaan hak akses.
- Ekspor data tetap gratis pada semua paket; menurunkan paket tidak menghapus data yang sudah ada.
