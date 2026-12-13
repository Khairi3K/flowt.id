# Audit BIZ-1

Tanggal audit: 2026-12-14. Branch: `feat/biz-ui`; checkpoint: `684640a`.

## Cakupan route

Route page yang terdaftar: `/biz/new`, `/biz/[bizId]`, dan `/biz/[bizId]/[...slug]`. Catch-all merender halaman fitur berdasar slug, sehingga seluruh route produk berbagi `BusinessShell` dan mayoritas menggunakan `BusinessFeaturePage`.

Matriks route yang sudah dimiliki E2E (`tests/e2e/layout-audit.spec.ts`):

`new`, home, sales, sales/new, sales/quick, sales/:invoiceId, sales/recurring, purchases, purchases/new, purchases/:billId, expenses/new, cash, cash/reconcile, contacts, contacts/:contactId, items, reports, reports/profit-loss, reports/position, reports/cash-flow, reports/receivable-aging, reports/payable-aging, reports/expenses, accounting/journal, accounting/journal/new, accounting/coa, accounting/periods, tax, ai, ai/review, team, plan, shared, budget, owner-flow, move, settings, more.

## Peta implementasi

| Lapisan | File | Catatan |
| --- | --- | --- |
| Route shell | `src/app/biz/layout.tsx` | Membungkus route Bisnis |
| Navigasi/workspace | `src/features/business/components/business-shell.tsx` | Sidebar, header mobile, switcher, bottom nav masih khusus Bisnis |
| Beranda | `src/features/business/components/business-home.tsx` | Hero sederhana, empat metrik, ringkasan saldo dan jurnal |
| Halaman fitur | `src/features/business/components/business-feature-page.tsx` | Dispatcher dan komposisi beragam route dalam satu file |
| Form transaksi | `src/features/business/components/business-forms.tsx` | Form penjualan, tagihan, pengeluaran dan jurnal |
| Setup workspace | `src/features/business/components/business-wizard.tsx` | Wizard usaha dengan kontrol native |
| Pola Personal bersama | `src/components/layout/{page,bottom-nav,logo}.tsx`, `src/components/patterns/*`, `src/components/ui/*` | Page, navigasi, Logo, Money, Card, kontrol dialog/select/date, badge, chart |

## Parity UI saat audit

| Elemen | Personal | Bisnis sebelum | Status |
| --- | --- | --- | --- |
| Header identitas | Hero berlogo horizontal, bantuan, pengaturan, keluar | Chip nama workspace dan menu hamburger | Berbeda; harus menyatu |
| Pindah workspace | Dialog dari chip “Pribadi” | Dua switcher berbeda (desktop/mobile) | Duplikasi; pemicu logo harus tunggal |
| Page / gutter | `Page` dan batas lebar | Memakai `Page`, beberapa halaman lama tanpa ritme seragam | Sebagian shared |
| Navigasi HP | Komponen `BottomNav` lima tujuan dan tombol tambah menonjol | Nav lima item custom yang fixed menutup konten panjang | Tidak parity; perlu satu komponen bersama |
| Hero / ringkasan | Pola visual bermerek, Money tabular, aksi bantuan | Hero hijau polos dan KPI cards generik | Perlu struktur dan motif shared |
| Daftar / status | `ListGroup`, `Money`, `Chip`/`Badge` | Banyak list dan nilai uang dirakit manual | Perlu konsistensi |
| Select / tanggal / nominal | `SelectField`, `DateField`, `Money`/`AmountInput` | Native select/date dan nominal teks | Perlu diganti pada route Bisnis |
| Chat/model picker | Komponen Flowt AI Pribadi | UI AI Bisnis sendiri | Audit implementasi lanjutan diperlukan |
| Empty/loading/error | Shared Card dan pola fitur | Variasi teks manual | Perlu parity visual |
| Copy | Kamus Personal dan `business.ts` id/en | Beberapa string inline / nilai enum mentah | Perlu sweep lokalisasi |

## Bukti visual awal

Capture yang sudah ada di `docs/design/screens/biz/coverage/` berjumlah 84 PNG. Route utama seperti home, journal, move, reports, sales, cash, dan owner-flow tersedia di 390px; sebagian route utama memiliki 320/360/430/768/1024/1280/1440/1920. Capture saat ini hanya menunjukkan bahasa default dan bukan rekaman lengkap id/en seluruh route.

Perbandingan visual awal dilakukan dengan `home-390.png`, `journal-390.png`, `move-390.png`, `more-390.png` dan `docs/design/ux4/after/390/home.png` sebagai bukti UI yang ada di repositori. Folder feedback owner dari brief tidak tersedia di workspace; screenshot tersebut tidak diklaim sebagai feedback owner. Temuan yang terlihat: bottom nav Bisnis menutupi isi panjang; home menampilkan nilai mentah seperti `sales_invoice` dan tanggal ISO; header identitas tidak mengikuti home Personal; halaman pindah transaksi memakai daftar penuh dan CTA berulang; menu “Akses cepat” datar dan kehilangan label akibat konten di bawah nav.

## Kontrol native yang ditemukan

`business-wizard.tsx`: select badan usaha. `business-feature-page.tsx`: select mode, tanggal tutup buku, filter status, tanggal jurnal, akun debit/kredit, peran anggota, tipe kontak/item, akun pribadi. Semua perlu diganti kontrol bersama tanpa mengubah validasi, state, atau efek simpan.

## Batas perubahan

Brief BIZ-1 ini adalah pekerjaan visual, interaksi presentasi, aksesibilitas dan copy. Jangan ubah aturan debit/kredit, perhitungan saldo/status, bentuk data, repository, endpoint, pajak, atau efek save/delete. Perilaku form existing tetap menjadi invariant.

