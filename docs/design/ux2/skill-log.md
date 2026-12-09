# UX-2 skill log

| Skill | Status | Dampak/catatan |
|---|---|---|
| `last30days` | Dicoba; query tertahan gate plan host. | Tidak mengklaim riset runtime berhasil. Benchmark 12 produk dilengkapi pencarian web biasa; metode dan batas sumber ada di `benchmarks.md`. |
| `ui-ux-pro-max` | Dipakai untuk cek tipe, grafik, kontras, dan heuristik layout. | Rekomendasi generik tidak mengubah arah hijau yang dipilih owner atau referensi Flowt. |
| `frontend-design` | Dipakai saat mengeksplorasi tiga arah tema. | Prototipe bank-green, cobalt, graphite disimpan; bank-green menjadi default sesuai preferensi owner. |
| `unslop` | Dipakai pada Chat dan pass visual produk. | Menghapus lapisan komposer ganda, ikon kirim kosong, wrap saran dan komposisi dekoratif; tidak mengklaim pass sembilan langkah penuh untuk semua layar. |
| `web-design-guidelines` | Dibaca dan diterapkan pada Home dan Flowt AI; dilengkapi axe serta audit layout. | Tidak ditemukan pelanggaran axe, target kecil, clipping, atau overflow pada hasil akhir. Checklist perangkat fisik masih perlu dijalankan owner. |
| `vercel-composition-patterns` | Dibaca. | Tidak ada pemecahan menjadi API compound baru; belum ada bukti pola boolean-prop yang perlu direfaktor untuk tujuan UX ini. |
| `vercel-react-best-practices` | Dibaca dan digunakan pada komponen React/Next. | Auto-grow komposer dibatasi, interaksi DOM di effect, dan pemuatan AI tetap tiruan. |
| `next-best-practices` | Dipakai; dokumentasi Next 16 lokal dibaca sebelum perubahan route/layout. | Build Next.js 16.5.1 lulus. |
| `replica-design` | Dipakai untuk pilihan token dan checker kontras. | 24 pasangan teks/UI pada tiga tema lulus WCAG AA. |
| `replica-diff` | Dipakai pada Home dan Flowt AI. | Skor layout terhadap screenshot referensi lama: Home 18.1, Chat 10.0; verdict berbeda karena referensi punya crop, hierarki, dan komposisi berbeda. Diff ada di `diffs/`. Ini bukan target untuk menyalin tampilan. |
| `replica-brand` | Sweep final dijalankan. | Tidak menemukan nama, domain, atau warna merek pembanding yang dihindari. |
| `replica-test` | Dipakai untuk regresi E2E. | Suite penuh 66/66 lulus; fokus mencakup alur utama serta state chat/upload. |
| `replica-entrepreneur` | Tidak dijalankan. | Ulasan pengguna publik tidak diperlukan untuk pass visual ini; tidak ada klaim bahwa keluhan pengguna sudah divalidasi. |
| `webapp-testing` | Dipakai untuk Playwright dan screenshot. | Screenshot 390px, variasi chat, audit 245 route/viewport. |
| `humanizer` | Tidak dijalankan sebagai pass terpisah. | Copy UI dipertahankan ringkas dalam Bahasa Indonesia; audit copy penuh belum dilakukan. |
| `ponytail` | Dipakai sepanjang implementasi. | Tidak menambah dependency baru; perubahan tetap memakai komponen dan stack terpasang. |
| `systematic-debugging` | Dipakai pada bug composer dan overflow. | Temuan ditelusuri melalui DOM/style lalu diperbaiki dan diuji ulang. |
| `verification-before-completion` | Dipakai sebelum pelaporan. | Perintah akhir dijalankan setelah perubahan terakhir; bukti hasil dicatat di `progress.md`. |
| `find-skills` | Dipakai untuk menilai kandidat tambahan. | Tidak memasang skill baru karena kandidat UI/chat yang ditemukan tumpang tindih dengan skill repo dan tidak menambah kemampuan yang diperlukan. |
| `anti-yapping` | Dipakai sebagai panduan komunikasi. | Tidak ada kode khusus. |
| `reverse-engineer-anything` | Tidak dipakai. | Task mengubah source Flowt; tidak menganalisis atau mengekstrak aplikasi pihak lain. |

Tidak ada skill tambahan dipasang dan tidak ada dependency npm baru.
