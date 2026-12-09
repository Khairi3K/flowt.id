# UX-5 — Inventaris overlay dan ukuran

Ukuran berasal dari Playwright Chromium dengan viewport CSS dan toleransi batas ±0,5px. Baseline DPR 3 tersimpan di `before/`; hasil sesudah perubahan ada di `after/`. Lebar dihitung dari bounding box panel, bukan lebar viewport yang diperkirakan CSS.

| Overlay | File / primitive | Cara membuka | Sebelum (390px) | Sesudah (320/360/390/430px) | Desktop |
| --- | --- | --- | --- | --- | --- |
| Pilih rekening | `src/features/home/components/home-screen.tsx` → `ResponsiveDialog` | Home → tombol “Tampilkan akun” | Belum diukur; primitive berbagi lebar 92vw | x=0, lebar=viewport | Tetap dialog terpusat |
| Keluar dari akun | `src/features/home/components/home-screen.tsx` → `ResponsiveDialog` | Home → tombol “Keluar dari akun” | x=0, lebar 358,8px; sisa kanan 31,2px | x=0, lebar=viewport | Tetap dialog terpusat |
| Pilih model Flowt | `src/features/assistant/components/model-picker.tsx` → `ResponsiveDialog` | Assistant → pemilih model | x=0, lebar 395,6px; melewati kanan 5,6px | x=0, lebar=viewport | Tetap diposisikan dekat pemicu dan dibatasi viewport |
| Hapus transaksi | `src/features/transactions/components/transaction-detail-page.tsx` → `AlertDialog` | Transaksi → detail → “Hapus transaksi” | Kartu tengah berlebar 11/12 viewport | x=0, lebar=viewport, radius di atas, scroll internal | Tetap dialog terpusat |
| Hapus akun | `src/features/accounts/components/account-detail.tsx` → `AlertDialog` | Akun → detail akun kosong → “Hapus” | Sama dengan AlertDialog | x=0, lebar=viewport | Dialog terpusat |
| Hapus budget | `src/features/budget/components/budget-detail.tsx` → `AlertDialog` | Budget → detail kategori → “Hapus” | Sama dengan AlertDialog | x=0, lebar=viewport | Dialog terpusat |
| Edit akun | `src/features/accounts/components/account-detail.tsx` → `ResponsiveDialog` | Akun → detail → “Ubah” | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Tanggal | `src/components/ui/date-field.tsx` → `ResponsiveDialog` | Form tambah/edit → kolom tanggal | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Bulan laporan | `src/components/ui/month-field.tsx` → `ResponsiveDialog` | Laporan → bulan kalender → kolom bulan | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Alokasi budget / saran budget | `src/features/budget/components/budget-dashboard.tsx` → `ResponsiveDialog` | Budget → tambah alokasi / saran | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Edit alokasi budget | `src/features/budget/components/budget-detail.tsx` → `ResponsiveDialog` | Detail budget → edit | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Pilihan tambah lampiran | `src/features/assistant/components/assistant-chat.tsx` → `ResponsiveDialog` | Chat → lampiran | Sama dengan primitive `ResponsiveDialog` | x=0, lebar=viewport | Dialog terpusat |
| Menu percakapan | `src/features/assistant/components/assistant-chat.tsx` → menu anchored | Chat → tombol elipsis | Menu mengikuti pemicu | Tetap anchored; bukan sheet | Tetap anchored |
| Hapus percakapan | `src/features/assistant/components/assistant-chat.tsx` → item menu | Chat → elipsis → hapus | Item menu melakukan aksi langsung, tanpa panel konfirmasi | Tidak punya bounding box overlay | Sama |
| Filter transaksi dan kategori | `src/features/transactions/components/transaction-list-page.tsx`, `src/components/ui/select-field.tsx` | Daftar transaksi → filter / pilih opsi | Filter berupa kontrol inline; select memakai picker native OS | Tidak ada panel web untuk meluber | Kontrol tetap inline / picker OS |
| Hapus tagihan/target; konfirmasi data demo | `src/features/bills/components/bills-dashboard.tsx`, `src/features/targets/components/targets-dashboard.tsx`, pengaturan | Aksi hapus / muat / kosongkan demo | `window.confirm` native browser; tidak dirender sebagai panel aplikasi | UI OS/browser, di luar bounding box halaman | UI OS/browser |

Penyebab utama sheet bergeser adalah aturan global `.flowt-dialog { width: var(--layout-dialog-width) }` berada di luar cascade Tailwind sehingga menimpa `w-full`. Pemilih model juga memiliki konten flex dengan lebar intrinsik yang memaksa panel melewati layar. `AlertDialog` terpisah dari primitive sheet dan selalu memakai kartu 11/12 viewport. Perbaikan ditaruh pada aturan shared, bukan fitur pemanggil.

## Keluaran visual

- Sebelum: `before/home-320-dpr3.png`, `home-360-dpr3.png`, `home-390-dpr3.png`, `home-430-dpr3.png`, `logout-390-dpr3.png`, `model-390-dpr3.png`.
- Sesudah: `after/390/` berisi Home, assistant, sheet rekening/logout, model picker, dan konfirmasi hapus; setiap ukuran lain punya capture Home dan assistant.
- Tombol Tambah: crop DPR 1, 2, 3 tersimpan sebagai `after/add-dpr-*.png`; crop awal DPR 3 diambil dari screenshot full `before/home-390-dpr3.png`.

Select native mengikuti UI sistem operasi sehingga screenshot internal web tidak bisa menjamin dimensi picker-nya. Pengecekan keyboard/safe-area pada iOS dan Android fisik tetap diperlukan.
