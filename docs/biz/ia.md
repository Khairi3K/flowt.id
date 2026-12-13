# Arsitektur informasi Flowt Bisnis

## Rute

| Tujuan | Rute |
|---|---|
| Buat workspace | `/biz/new` |
| Beranda / Lainnya | `/biz/[bizId]`, `/biz/[bizId]/more` |
| Penjualan | `/biz/[bizId]/sales`, `/sales/new`, `/sales/quick`, `/sales/[invoiceId]`, `/sales/recurring` |
| Pembelian & biaya | `/biz/[bizId]/purchases`, `/purchases/new`, `/purchases/[billId]`, `/expenses/new` |
| Kas & bank | `/biz/[bizId]/cash`, `/cash/reconcile` |
| Data | `/biz/[bizId]/contacts`, `/contacts/[contactId]`, `/items`, `/items/new` |
| Laporan | `/biz/[bizId]/reports`, `/reports/[type]` |
| Akuntansi | `/biz/[bizId]/accounting/journal`, `/journal/new`, `/journal/[journalId]`, `/accounting/coa`, `/accounting/periods` |
| Pajak & AI | `/biz/[bizId]/tax`, `/ai`, `/ai/review` |
| Tim & pengaturan | `/biz/[bizId]/team`, `/plan`, `/shared`, `/settings` |

## Navigasi

- HP: Beranda, Penjualan, Tambah, Pembelian, Laporan; menu Lainnya berisi area sekunder.
- Tablet: gutter 24px, kartu dua kolom bila cukup, bottom navigation tetap.
- Desktop: sidebar 256px, grup Ringkasan/Transaksi/Data/Akuntansi/Laporan, konten maks 1200px.
- Switcher HP berupa bottom sheet dan desktop popover. Chip selalu menyebut “Pribadi” atau nama usaha aktif.
- URL `[bizId]` menang atas workspace state. ID tidak dikenal membuka halaman “Bisnis tidak ditemukan”; peran tanpa akses membuka state khusus.

Tabel rinci layar dan state ada pada `checklist.md`.
