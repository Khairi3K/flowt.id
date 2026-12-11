# UX-4 slop register

Register ini mengikuti temuan visual V1?V10. Status terbuka berarti masih perlu screenshot dan review visual; jangan dianggap tuntas hanya karena ada perubahan kode.

| ID | Sebelum | Sesudah / bukti | Status dan alasan |
|---|---|---|---|
| V1 | Hijau gelap menutupi banyak permukaan. | `before/390/home.png`, `after/390/home.png` | Open ? dominasi warna masih terlihat; direction A/B belum diuji. |
| V2 | Topbar logo dan judul layar dalam bersaing. | `src/components/layout/app-shell.tsx` | Fixed ? topbar merek duplikat dihapus; masih perlu sweep semua route. |
| V3 | Judul besar dan eyebrow tanpa fungsi. | `evidence/390/home-navigation.png` | Open ? beberapa label dihapus, konsistensi semua route belum dinilai. |
| V4 | Kartu putih memakai bingkai dan elevasi seragam. | `after/390/` | Open ? butuh audit layar per layar, belum ada perbandingan skor. |
| V5 | Grafik EKG memberi asosiasi kesehatan. | `src/components/illustrations/menu-illustration.tsx` | Fixed ? bentuk arus batang lebih sesuai konteks keuangan. |
| V6 | Pil jumlah rekening dan label IDR/bulan membingungkan. | `tests/e2e/ux4-data-consistency.spec.ts` | Fixed ? label rekening dan ringkasan mata uang diperjelas. |
| V7 | Ikon kategori generik dan Lainnya berupa titik tiga. | `src/data/seed/categories.ts`, `src/components/patterns/category-icon.tsx` | Fixed ? katalog memakai ikon kontekstual dan ikon bentuk untuk kategori lain. |
| V8 | Empty state hanya copy/tombol pada beberapa layar. | `src/features/transactions/components/transaction-list-page.tsx` | Open ? transaksi diperbaiki; semua layar kosong belum disapu. |
| V9 | Catatan composer terpecah dan tidak rata. | `evidence/390/assistant-empty.png` | Fixed ? catatan privasi/kuota jadi satu baris. |
| V10 | Garis alir hanya menjadi detail Home. | `direction-v4.md` | Open ? belum diterapkan lintas layar dalam. |

Tidak ada klaim bahwa temuan tingkat tinggi sudah nol: V1 dan audit lintas layar masih terbuka.
