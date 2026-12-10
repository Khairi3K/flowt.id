# Checklist rilis Flowt AI

## Paket dan Tampilan Bersama

- [ ] Tentukan harga Premium, pilih penyedia pembayaran, lalu verifikasi paket/kuota di server.
- [ ] Ganti aktivasi paket lokal dengan pembayaran dan entitlement server.
- [ ] Ganti Shared View lokal dengan token server acak, expiry, pencabutan server, dan otorisasi per akun pada setiap permintaan.
- [ ] Tetapkan `SUPPORT_EMAIL` yang resmi sebelum mengaktifkan jalur dukungan.
- [ ] Pastikan kunci aplikasi/PIN tidak dianggap sebagai pengganti autentikasi server.

Sebelum mengaktifkan Gemini atau Premium untuk pengguna:

- [ ] Simpan `GEMINI_API_KEY` hanya di secret manager server; jangan kirim ke browser, log, atau screenshot.
- [ ] Tetapkan `GEMINI_MODEL_FLOWT_4_5`, `GEMINI_MODEL_FLOWT_5_0`, dan `GEMINI_MODEL_FLOWT_5_1` pada server sesuai model yang tersedia saat rilis.
- [ ] Validasi paket, kuota, izin pengguna, dan model yang boleh dipakai **di server** pada setiap request; jangan percaya plan dari klien.
- [ ] Uji fallback model, kegagalan upstream, limit request, timeout dan respons kosong.
- [ ] AI hanya menyusun draf. Simpan transaksi/budget/tagihan hanya setelah konfirmasi pengguna.
- [ ] Periksa minimisasi konteks, redaksi data finansial, retensi, rate limit, dan audit log tanpa isi rahasia.
- [ ] Jalankan test aksesibilitas dan E2E model gratis/premium, kuota, persetujuan, serta pemulihan error.
- [ ] Tampilkan batas layanan dan kebijakan privasi dengan copy yang sudah ditinjau.

UX-3 memakai adapter lokal. Tombol aktivasi Premium yang ada hanya untuk pratinjau lokal; belum ada pembayaran atau entitlement server.
