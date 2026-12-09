# Inventaris route UX-1

Route dinormalisasi dari `src/app/` (Next.js App Router 16.5.1). Route dengan parameter memakai ID deterministik dari repository demo. Route `/login` dan `/welcome` adalah alias menuju padanan Bahasa Indonesia.

| Route | File | Status | Catatan |
|---|---|---|---|
| `/` | `src/app/page.tsx` | Aktif | Pengarah onboarding atau Home menurut sesi |
| `/welcome` | `(onboarding)/welcome/page.tsx` | Aktif | Alias onboarding |
| `/onboarding` | `(onboarding)/onboarding/page.tsx` | Aktif | Empat langkah onboarding |
| `/login` | `(onboarding)/login/page.tsx` | Aktif | Alias `/masuk` |
| `/masuk` | `(onboarding)/masuk/page.tsx` | Aktif | Login demo |
| `/daftar` | `(onboarding)/daftar/page.tsx` | Aktif | Registrasi tiruan |
| `/lupa-password` | `(onboarding)/lupa-password/page.tsx` | Aktif | Status reset tiruan |
| `/home` | `(main)/home/page.tsx` | Aktif | Ringkasan, akun, Flowt Shortcuts, transaksi terbaru |
| `/expenses` | `(main)/expenses/page.tsx` | Aktif | Grafik dan rincian pengeluaran |
| `/budget` | `(main)/budget/page.tsx` | Aktif | Budget bulanan |
| `/budget/[budgetId]` | `(main)/budget/[budgetId]/page.tsx` | Aktif | Detail alokasi; capture memakai alokasi kategori seed bulan terbaru |
| `/transactions` | `(main)/transactions/page.tsx` | Aktif | Filter dan daftar transaksi |
| `/transactions/[id]` | `(main)/transactions/[id]/page.tsx` | Aktif | Detail transaksi; capture memakai transaksi seed pertama |
| `/accounts` | `(main)/accounts/page.tsx` | Aktif | Daftar akun |
| `/accounts/new` | `(focus)/accounts/new/page.tsx` | Aktif | Form akun |
| `/accounts/[id]` | `(main)/accounts/[id]/page.tsx` | Aktif | Detail akun; capture memakai akun `acc-bca` |
| `/reports` | `(main)/reports/page.tsx` | Aktif | Laporan keuangan |
| `/bills` | `(main)/bills/page.tsx` | Aktif | Daftar tagihan |
| `/bills/[billId]` | `(main)/bills/[billId]/page.tsx` | Aktif | Detail tagihan; capture memakai tagihan seed pertama |
| `/targets` | `(main)/targets/page.tsx` | Aktif | Target dan kontribusi |
| `/add` | `(focus)/add/page.tsx` | Aktif | Tambah transaksi manual |
| `/add?tab=ai` | `(focus)/add/page.tsx` | Aktif | Tab Flowt AI |
| `/add?tab=upload` | `(focus)/add/page.tsx` | Aktif | Tab Upload |
| `/add/review` | `(focus)/add/review/page.tsx` | Aktif | Review impor |
| `/assistant` | `(focus)/assistant/page.tsx` | Aktif | Chat Flowt AI |
| `/settings` | `(main)/settings/page.tsx` | Aktif | Pengaturan, locale, data demo |
| `/help` | `(main)/help/page.tsx` | Aktif | Pusat bantuan |
| `/premium` | `(main)/premium/page.tsx` | `PageStub` | Fase 12 |
| `/recap` | `(main)/recap/page.tsx` | `PageStub` | Fase 12 |
| `/dev/components` | `(dev)/dev/components/page.tsx` | Aktif | Galeri primitif/pola |
| `/dev/home-preview` | `(dev)/dev/home-preview/page.tsx` | Aktif | State loading/error/empty Home |
| `/dev/expenses-preview` | `(dev)/dev/expenses-preview/page.tsx` | Aktif | State preview Pengeluaran |
| `/dev/transactions-preview` | `(dev)/dev/transactions-preview/page.tsx` | Aktif | State preview Transaksi |
| `/dev/directions` | `(dev)/dev/directions/page.tsx` | Aktif | Perbandingan Home dan Flowt AI dengan tema bank-green, cobalt, graphite |
| `/manifest.webmanifest` | `src/app/manifest.ts` | Aktif | Manifest PWA |
| `/_not-found` | `src/app/not-found.tsx` | Aktif | Halaman not-found; audit dibuka melalui `/__ux-audit-not-found` |

## Komponen yang diaudit

- **UI:** `alert-dialog`, `avatar`, `badge`, `button`, `card`, `chip`, `chip-group`, `coachmark`, `field-trigger`, `icon-button`, `input`, `progress-bar`, `responsive-dialog`, `select-field`, `skeleton`, `switch`, `tabs`, `textarea`, `toast`.
- **Pola:** `action-card`, `amount-input`, `category-icon`, `date-stepper`, `empty-state`, `insight-card`, `list-row`, `money`, `month-switcher`, `page-header`, `period-select`, `quick-action`, `search-field`, `section-header`, `stat-tile`.
- **Layout:** `app-shell`, `auth-route-guard`, `bottom-nav`, `page-stub`, `side-nav`.
- **Galeri:** `/dev/components` merender komponen, pola, dan contoh state dengan data seed deterministik.

## Token lama sebelum UX-1

`src/styles/tokens.css` memakai primary biru `#0058E0` (hue OKLCH/HSV referensi sekitar 216Â°), aksen `#F3B627`, canvas `#F5F5F5`, permukaan `#FFFFFF`, ink `#202631`, font Plus Jakarta Sans; ukuran teks 12â€“36px, kontrol 44â€“56px, radius 8/12/16/20/999px, dua bayangan, gerak 140/180ms. Nilai lengkap dipertahankan dalam commit sebelum pass token dan dapat dilihat di riwayat Git.

## Baseline

`pnpm typecheck`, `pnpm lint`, `pnpm test` (144/144), `pnpm build`, dan `pnpm test:e2e` (63/63) lulus sebelum perubahan visual. Capture Playwright baseline disimpan di `docs/design/audit/before/`; detail pengukuran layout dan temuan manual ada di `audit-report.md`.
