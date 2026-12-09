# Arsitektur

## Aliran data

`UI → hooks TanStack Query → interface Repository → LocalRepository (localStorage)`. Fase 14 akan menambah implementasi API tanpa mengganti komponen. Komponen tidak membaca seed ataupun localStorage secara langsung.

Home mengambil `AppData` melalui `useRepositoryData`; mutasi untuk memuat dan mengosongkan data demo memperbarui cache Query. Perhitungan saldo per akun, total IDR, ringkasan bulan, dan tagihan terdekat berada di `src/domain/`. Route `/dev/home-preview` menyediakan state pratinjau Home hanya selama development.

Transaksi manual dan manajemen akun memakai hooks di `src/data/repositories/hooks.ts`; mutasi menyimpan `AppData` melalui repository lokal, memperbarui cache, lalu menginvalidasi query. `src/domain/manual-transactions.ts` membentuk catatan pengeluaran, pemasukan, transfer, biaya transfer terpisah, dan pembayaran tagihan. Pembayaran tagihan menjadi satu transaksi pengeluaran dengan `billId` dan tanggal jatuh tempo yang dibayar; jadwal tagihan berulang maju dari transaksi tersebut. Status lunas dihitung dari riwayat transaksi. `src/domain/account-activity.ts` menghitung aktivitas/ringkasan akun serta mengatur upsert dan aturan penghapusan. Transfer antar mata uang diblokir sampai dukungan kurs transfer tersedia. Akun yang dirujuk transaksi, tagihan, atau target tidak dapat dihapus, dan mata uang terkunci setelah ada aktivitas yang merujuk.

Daftar transaksi memakai `useInfiniteQuery` dan `Repository.listTransactions` untuk filter, pencarian, serta halaman berukuran tetap. URL menyimpan filter yang tervalidasi. Aturan pengelompokan tanggal Jakarta, total harian IDR, serta update/delete/restore berada di `src/domain/transaction-list.ts` dan `transaction-mutations.ts`. Penghapusan menginvalidasi cache Home, akun, daftar, dan detail; snapshot sementara mendukung aksi Urungkan. Menghapus transfer juga menghapus biaya admin tertaut, sedangkan menghapus pembayaran tagihan membatalkan status lunasnya.

Pengeluaran memakai `useRepositoryData` dan agregasi murni `src/domain/expense-analytics.ts`; filter periode, akun, dan tab rincian disimpan di URL. Recharts hanya berada pada client-only wrappers di `src/components/charts/`; breakdown dan grafik dapat dipilih untuk membuka `/transactions` dengan filter tanggal serta kategori, akun, atau merchant. `/dev/expenses-preview` menyediakan loading/error/empty selama development.

Budget memakai `useRepositoryData` dan mutasi TanStack Query di `src/data/repositories/hooks.ts`. `src/domain/budget.ts` menghitung total IDR, alokasi per kategori, baris tanpa kategori, status laju belanja, sisa harian, salinan bulan, saran tiga bulan, serta ambang notifikasi dengan aritmetika integer. Penyimpanan lokal memakai `flowt:data:v2`; `migrations.ts` mengonversi data `v1`, mempertahankan domain lain, dan menormalkan budget lama ke total + alokasi. `/budget` memakai query bulan di URL; `/budget/[budgetId]` menampilkan transaksi yang terkait dengan alokasi atau kelompok tanpa kategori.

Laporan memakai agregasi murni `src/domain/financial-report.ts`, filter bulan/rentang kustom dan akun disimpan di URL, dan tren enam bulan dirender lewat client-only Recharts. Arus kas mengabaikan transfer; aset/liabilitas memakai saldo akun terhitung dan kurs bertanggal. Tab pada `/reports` membuka Budget, Tagihan, dan Target karena bottom navigation lima slot telah terpakai.

Tagihan disimpan di `AppData.bills` dengan tanggal jatuh tempo berikutnya, pengulangan, kategori, akun bayar, dan pengingat. `src/domain/bills.ts` menghitung status dari transaksi bertaut dan memajukan tanggal untuk sekali, mingguan, bulanan, atau tahunan; anchor tanggal mempertahankan 31 saat melewati Februari. `/bills/[billId]` menampilkan riwayat pembayaran. Target disimpan di `AppData.goals`; `goalContributions` hanya mencatat alokasi tanpa transaksi atau perubahan saldo akun. Migrasi localStorage menormalkan data bill/goal lama.

Autentikasi memakai hooks TanStack Query yang memanggil interface `AuthClient`; `LocalAuthClient` menyimpan sesi/profil demo di localStorage untuk Fase 4. `AuthRouteGuard` mengarahkan pengguna sesuai sesi dan status onboarding. Fase 14 mengganti adapter ini dengan autentikasi backend.

`src/domain/` berisi tipe, schema, dan fungsi murni tanpa React atau I/O. `src/data/seed/` menyimpan seluruh data demo. `src/data/repositories/` mengimplementasikan penyimpanan lokal dan menjadi batas integrasi backend. `src/lib/` memuat helper uang, tanggal, dan random deterministik.

## Peta folder

```text
src/
  app/                 App Router, route groups onboarding/main/focus/dev
  components/
    ui/                 primitif UI tanpa logika bisnis
    charts/             pembungkus client-side Recharts
    patterns/            pola komposisi lintas fitur
    layout/              shell, navigasi, stub halaman
    illustrations/       ilustrasi vektor Flowt
    dev/                 galeri komponen untuk development
  data/
    auth/                 interface AuthClient dan adapter local
    repositories/        interface dan local adapter
    seed/                institutions, categories, demo
  domain/               types, schemas, perhitungan murni
  features/              UI, hooks, dan logika per fitur
    auth/                 form login/daftar, lupa kata sandi, hooks
    home/                 ringkasan saldo, akun, shortcut, transaksi terbaru
    accounts/             daftar, form, detail, saldo dan aktivitas akun
    transactions/         daftar/filter/detail, form manual, hapus dan urungkan
    expenses/             tren dan breakdown pengeluaran per kategori/akun/merchant
    budget/                total bulanan, alokasi kategori, saran, dan detail pengeluaran
    onboarding/           alur perkenalan produk
  i18n/                  pesan id/en dan helper terjemahan
  lib/                   format uang, tanggal, random
  providers/             provider React Query dan repository
  stores/                state UI Zustand
  styles/                design tokens CSS
tests/e2e/               Playwright smoke, galeri, dan route produksi
docs/design/
  reference/              sembilan screenshot hasil crop
  screens/phase-02/       screenshot fondasi
  screens/phase-03/       screenshot dan diff galeri komponen
```

## Batas komponen

- `ui/` berisi kontrol generik dan status aksesibelnya; tidak mengimpor fitur, seed, atau repository.
- `patterns/` menggabungkan primitif, domain helper, dan ikon ke pola lintas fitur. Data transaksi harus disuplai lewat props.
- `features/<nama>/` mengelompokkan UI, hooks, dan logika satu fitur. Fitur tidak mengimpor internal fitur lain.
- `illustrations/` hanya gambar vektor React/SVG orisinal.
- `app/(dev)/dev/components` memakai data seed pada server untuk galeri dev, dan memanggil `notFound()` saat build produksi.

## Route

- `/` dan `AuthRouteGuard` memilih `/onboarding`, `/masuk`, atau `/home` berdasar status onboarding dan sesi.
- `/onboarding`, `/masuk`, `/daftar`, `/lupa-password` adalah route publik tanpa shell navigasi utama; `/welcome` dan `/login` mengarah ke route Bahasa Indonesia.
- Route privat diarahkan ke onboarding atau login ketika sesi belum tersedia. Pengaturan menyediakan logout demo.
- `(main)` memakai bottom navigation pada layar kecil dan sidebar mulai 1024px.
- `(focus)` untuk `/add`, `/assistant`, dan `/accounts/new`, tanpa navigasi utama.
- Route fitur berikutnya tersedia sebagai stub sesuai nomor fase di tabel fase `AGENTS.md`.
- `/dev/components` hanya untuk pratinjau desain selama development.
- `/dev/home-preview` hanya untuk memeriksa state loading/error/empty Home selama development.
- `/dev/transactions-preview` hanya untuk memeriksa state loading/error/empty daftar transaksi selama development.
- `/dev/expenses-preview` hanya untuk memeriksa state loading/error/empty pengeluaran selama development.

## Batas berikutnya

Fase 2 menyiapkan shell, fondasi domain, route, dan data. Fase 3 menambah token desain, primitif, pola, ilustrasi, dan galeri dev. Fase 4 menambah onboarding dan autentikasi tiruan melalui adapter lokal. Fase 5 membangun Home lewat repository lokal dan domain murni. Halaman bisnis berikutnya, autentikasi server, service worker offline, serta integrasi Gemini tetap dibangun pada fasenya masing-masing.
