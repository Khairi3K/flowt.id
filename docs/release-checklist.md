# Checklist rilis Flowt AI

## Bahasa dan konten

- [ ] Tinjau seluruh terjemahan Inggris oleh penutur asli; pastikan Help dan konten legal punya padanan lengkap.
- [ ] Jalankan pemindaian string literal, kunci locale yang tidak lengkap, serta layout untuk teks panjang pada semua route.
- [ ] Tandai bahasa selain `id` sebagai beta sampai terjemahan dan dukungan operasional ditinjau.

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

UX-5 mempertahankan adapter mock Flowt AI. Mode ini ditandai pada halaman lewat `data-ai-mode="mock"` untuk audit, tidak ditampilkan sebagai teks pada chat. Pastikan server Gemini dan alur persetujuan draf diverifikasi sebelum menyalakan AI untuk pengguna.

UX-5 menyimpan progres onboarding secara lokal sebelum akun dibuat. Jalankan alur onboarding → daftar → Home saat verifikasi rilis; sinkronisasi profil dilakukan setelah sesi tersedia.

## Flowt Bisnis

- [ ] Sebelum rilis backend, ganti repository bisnis lokal dengan implementasi API dan tegakkan otorisasi workspace/role di server.
- [ ] Adapter jawaban Flowt AI Bisnis saat ini berupa skrip lokal dari jurnal workspace aktif; integrasikan model server hanya setelah akses, kuota, dan batas data tervalidasi di server.
- [ ] Pertahankan pemisahan Pribadi/Bisnis untuk query, laporan, dan AI; hanya owner-flow dan pindah transaksi berkonfirmasi yang menghubungkan catatan.
- [ ] Tinjau ulang semua copy estimasi pajak terhadap sumber resmi dan konteks pengguna sebelum menampilkan angka final.
- [ ] Uji ekspor laporan, pembatasan role server, workspace ganda, dan pemulihan error repository sebelum membuka akses bisnis produksi.

BIZ-2 merombak UI dan tidak mengubah model, repository, kontrak API, aturan pajak, atau efek simpan/hapus. Tim, undangan, dan paket yang saat ini berupa pratinjau tetap harus diberi implementasi server sebelum rilis.


## Copilot lembar kerja Business ? BIZ-4

- [ ] Ganti seluruh fixture dan atribut `data-copilot-mode="mock"` / `data-workbook-mode="mock"` sebelum rilis; atribut tersebut menandai perilaku lokal yang belum terhubung ke layanan.
- [ ] Implementasikan dan audit autentikasi penyedia secara server-side; token tidak boleh masuk browser atau log.
- [ ] Pastikan setiap penulisan workbook melalui diff, persetujuan per pengguna, idempotensi, konflik/locking, serta audit yang dapat ditelusuri.
- [ ] Tinjau izin, retensi, minimisasi data, kuota paket, serta opsi ekspor .xlsx tanpa koneksi sebelum mengaktifkan integrasi.


## BIZ-3 Visual Business

- [ ] Selesaikan matriks state Baru/Padat lintas route, audit visual penuh Copilot, regresi pixel Personal, dan ukuran bundle; matriks state Berjalan sudah 304 capture; lihat `docs/phase-biz3-checklist.md`.
