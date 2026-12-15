# UX-5 — Perbaikan onboarding dan inisialisasi database

## Gejala dan akar masalah

Ketika `GET /api/auth/get-session` gagal saat pengguna menekan tombol terakhir onboarding, `ApiAuthClient.completeOnboarding()` tetap menunggu pembacaan sesi dan sinkronisasi profil opsional setelah menulis status ke `localStorage`. Penolakan request membuat mutation menampilkan banner **“Could not save this step. Try again.”**, walaupun langkah lokal tersimpan.

Database PGlite lokal juga ditemukan memiliki WAL rusak: log PostgreSQL menyebut `record with incorrect prev-link` dan `could not locate a valid checkpoint record`. Kondisi itu membuat endpoint autentikasi mengembalikan HTTP 500 dan menghasilkan error ketika akun dibuat. Selain itu, `next build` memuat modul route API secara paralel; pembuatan PGlite di tingkat modul membuat worker prerender mencoba membuka direktori yang sama.

## Perubahan

- `completeOnboarding()` sekarang hanya menyimpan status lokal. Sinkronisasi profil tetap dilakukan sesudah registrasi/login berhasil, ketika sesi tersedia.
- Database PGlite baru dibuka saat query pertama digunakan, sehingga worker build tidak memulai database dari import modul.
- Folder database rusak dipindahkan utuh sebagai cadangan ke `.data/flowt-corrupt-wal-20261215` (1.112 file, 62.167.916 byte). Database standar dibuat ulang dan dimigrasikan; isi cadangan tidak dihapus.

## Verifikasi

- `pnpm exec vitest run src/data/auth/api.test.ts`: uji regresi membuktikan langkah onboarding lokal selesai tanpa request sesi. Seluruh unit: 236/236 lulus.
- `pnpm exec tsx scripts/repro-ux5-api-onboarding.mts`: sesi disimulasikan gagal HTTP 500 pada akhir onboarding; browser menuju `/daftar` tanpa banner, registrasi API dan sinkronisasi profil menjawab 200, lalu browser mencapai `/home`.
- `scripts/capture-ux5-matrix.mts`: 40 route aplikasi dan 30 state Bisnis dikunjungi dalam `id/en` serta sesi aktif/kosong. Tidak ada `pageerror`, `console.error`, request gagal, atau HTTP error tak terduga. 404 token Shared View invalid dikecualikan sebagai respons yang disengaja.
- `pnpm build`: exit 0 tanpa error PGlite setelah inisialisasi ditunda. Node masih mencetak peringatan eksperimental `localStorage` pada prerender.

Screenshot owner `02-onboarding-error.png` tidak tersedia di folder feedback; gejala direproduksi dengan memicu kegagalan endpoint sesi pada alur lokal.
