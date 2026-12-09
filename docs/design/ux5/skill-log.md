# UX-5 — Catatan penggunaan skill

| Skill | Kapan dipakai | Keputusan konkret |
| --- | --- | --- |
| `systematic-debugging` | Sebelum edit komponen overlay | Ukur bounding box browser dan baca cascade: `ResponsiveDialog` x=0/358,8px pada 390px, model picker 395,6px; penyebabnya override lebar global dan flex intrinsic. |
| `ponytail` | Menentukan luas patch | Pakai aturan media bersama dan primitive yang sudah ada; tanpa paket, state, atau mekanisme overlay baru. |
| `vercel-react-best-practices` | Menyunting React | Gunakan komponen SVG statis kecil, tanpa state/effect tambahan; jangan memindahkan batas client. |
| `next-best-practices` | Sebelum menyunting proyek Next | Verifikasi dokumentasi Next 16 lokal; tidak ada perubahan convention route/server. |
| `vercel-composition-patterns` | Audit primitive overlay/card | Gunakan komposisi primitive yang ada dan style token; jangan membuat wrapper API baru. |
| `frontend-design` | Memilih pola dan detail permukaan | Hero mempertahankan kurva lebar; band akun memakai geometri angular rapat dengan warna rendah kontras. |
| `ui-ux-pro-max` | Cek layout mobile dan target sentuh | Pertahankan tepi sheet 0..viewport, hit area Tambah 58px, dan fokus yang terlihat. |
| `unslop` | Audit layar Home/AI/Pengeluaran/Budget/Transaksi | Hapus halo blur, inset sheen dekoratif, bayangan kartu tebal dan bentuk pattern berulang; tidak menambah ornamen. |
| `web-design-guidelines` | Review aksesibilitas dan visual | Tambah keadaan fokus solid, patuhi reduced motion, dan pertahankan scroll internal pada sheet. |
| `webapp-testing` | Reproduksi dan verifikasi browser | Jalankan Playwright Chromium pada ukuran 320–1280px serta tombol Tambah DPR 1/2/3. |
| `ponytail-review` | Sebelum commit | Tinjau seluruh diff dan scope empat perbaikan UX-5. |
| `replica-brand` | Sebelum penutupan | Jalankan sweep nama pembanding yang tersimpan di dokumen proyek; pertahankan brand Flowt. |
| `verification-before-completion` | Sebelum commit/laporan | Jalankan ulang perintah verifikasi dan laporkan keluaran aktual saja. |

## Lanjutan UX-5 — revisi Home

| Skill | Penerapan lanjutan |
| --- | --- |
| `systematic-debugging` | Mengukur SVG pola terhadap host di browser dan membaca `viewBox`, `preserveAspectRatio`, serta offset CSS sebelum mengubah sumber masalah. |
| `ponytail` | Memakai satu `FlowPattern` untuk Home, AI, promo, dan Premium; menghapus aset strip yang tidak lagi dipakai. Tidak ada paket atau lapisan komponen baru. |
| `frontend-design`, `ui-ux-pro-max`, `unslop` | Memilih dua hijau searah untuk strip, mempertahankan bidang putih setelahnya, dan menghapus hiasan pola pada ringkasan saldo. |
| `vercel-react-best-practices`, `next-best-practices` | SVG tetap presentasional dan statis; batas client/server dan convention route tidak berubah. Panduan Next 16 lokal telah diperiksa. |
| `webapp-testing`, `web-design-guidelines` | Menambah assertion grid dua baris dan cakupan pattern/overflow/kontras di 320–1920px; inspeksi visual Home dan AI; kontras teks putih 4,89:1 serta reduced motion diperiksa. |
| `ponytail-review`, `replica-brand`, `verification-before-completion` | Tinjau diff, jalankan sapuan brand, dan verifikasi semua perintah sebelum penutupan. |
