# Arsitektur

## Aliran data

`UI → hooks TanStack Query → interface Repository → LocalRepository (localStorage) atau ApiRepository (Route Handlers)`. Pilihan implementasi diatur oleh `NEXT_PUBLIC_REPOSITORY_MODE`; data seed dan localStorage hanya dibaca oleh adapter lokal atau alur impor satu kali.

Home mengambil `AppData` melalui `useRepositoryData`; mutasi untuk memuat dan mengosongkan data demo memperbarui cache Query. Perhitungan saldo per akun, total IDR, ringkasan bulan, dan tagihan terdekat berada di `src/domain/`. Route `/dev/home-preview` menyediakan state pratinjau Home hanya selama development.

Transaksi manual dan manajemen akun memakai hooks di `src/data/repositories/hooks.ts`; mutasi menyimpan `AppData` melalui repository lokal, memperbarui cache, lalu menginvalidasi query. `src/domain/manual-transactions.ts` membentuk catatan pengeluaran, pemasukan, transfer, biaya transfer terpisah, dan pembayaran tagihan. Pembayaran tagihan menjadi satu transaksi pengeluaran dengan `billId` dan tanggal jatuh tempo yang dibayar; jadwal tagihan berulang maju dari transaksi tersebut. Status lunas dihitung dari riwayat transaksi. `src/domain/account-activity.ts` menghitung aktivitas/ringkasan akun serta mengatur upsert dan aturan penghapusan. Transfer antar mata uang diblokir sampai dukungan kurs transfer tersedia. Akun yang dirujuk transaksi, tagihan, atau target tidak dapat dihapus, dan mata uang terkunci setelah ada aktivitas yang merujuk.

Daftar transaksi memakai `useInfiniteQuery` dan `Repository.listTransactions` untuk filter, pencarian, serta halaman berukuran tetap. URL menyimpan filter yang tervalidasi. Aturan pengelompokan tanggal Jakarta, total harian IDR, serta update/delete/restore berada di `src/domain/transaction-list.ts` dan `transaction-mutations.ts`. Penghapusan menginvalidasi cache Home, akun, daftar, dan detail; snapshot sementara mendukung aksi Urungkan. Menghapus transfer juga menghapus biaya admin tertaut, sedangkan menghapus pembayaran tagihan membatalkan status lunasnya.

Pengeluaran memakai `useRepositoryData` dan agregasi murni `src/domain/expense-analytics.ts`; filter periode, akun, dan tab rincian disimpan di URL. Recharts hanya berada pada client-only wrappers di `src/components/charts/`; breakdown dan grafik dapat dipilih untuk membuka `/transactions` dengan filter tanggal serta kategori, akun, atau merchant. `/dev/expenses-preview` menyediakan loading/error/empty selama development.

Budget memakai `useRepositoryData` dan mutasi TanStack Query di `src/data/repositories/hooks.ts`. `src/domain/budget.ts` menghitung total IDR, alokasi per kategori, baris tanpa kategori, status laju belanja, sisa harian, salinan bulan, saran tiga bulan, serta ambang notifikasi dengan aritmetika integer. Penyimpanan lokal memakai `flowt:data:v2`; `migrations.ts` mengonversi data `v1`, mempertahankan domain lain, dan menormalkan budget lama ke total + alokasi. `/budget` memakai query bulan di URL; `/budget/[budgetId]` menampilkan transaksi yang terkait dengan alokasi atau kelompok tanpa kategori.

Laporan memakai agregasi murni `src/domain/financial-report.ts`, filter bulan/rentang kustom dan akun disimpan di URL, dan tren enam bulan dirender lewat client-only Recharts. Arus kas mengabaikan transfer; aset/liabilitas memakai saldo akun terhitung dan kurs bertanggal. Tab pada `/reports` membuka Budget, Tagihan, dan Target karena bottom navigation lima slot telah terpakai.

Tagihan disimpan di `AppData.bills` dengan tanggal jatuh tempo berikutnya, pengulangan, kategori, akun bayar, dan pengingat. `src/domain/bills.ts` menghitung status dari transaksi bertaut dan memajukan tanggal untuk sekali, mingguan, bulanan, atau tahunan; anchor tanggal mempertahankan 31 saat melewati Februari. `/bills/[billId]` menampilkan riwayat pembayaran. Target disimpan di `AppData.goals`; `goalContributions` hanya mencatat alokasi tanpa transaksi atau perubahan saldo akun. Migrasi localStorage menormalkan data bill/goal lama.

Autentikasi memakai hooks TanStack Query yang memanggil interface `AuthClient`. `LocalAuthClient` mempertahankan mode demo lokal, sedangkan `ApiAuthClient` memakai Better Auth dengan sesi cookie httpOnly. `AuthRouteGuard` melindungi shell dan membiarkan halaman penerima `/shared/view/[token]` terbuka. Proxy Next.js memberi pemeriksaan awal; setiap Route Handler tetap memeriksa sesi serta kepemilikan data di server.

`src/domain/` berisi tipe, schema, dan fungsi murni tanpa React atau I/O. `src/data/seed/` menyimpan seluruh data demo. `src/data/repositories/` berisi kontrak, adapter lokal, dan adapter API; semua fitur memakai kontrak yang sama. `src/lib/` memuat helper uang, tanggal, dan random deterministik.

## Backend (Fase 14)

Route Handlers di `src/app/api/` menyediakan autentikasi, profil/onboarding, data keuangan, preferensi, paket, percakapan/kuota, impor lokal, dan tautan Shared View. `src/server/` berisi konfigurasi env yang divalidasi saat server dimulai, Better Auth, pemeriksaan sesi/otorisasi, respons HTTP, serta akses Drizzle. `src/server/db/schema.ts` dan `drizzle/` mendefinisikan skema PostgreSQL dan migrasi. Penggantian `AppData` memakai transaksi database dan nomor revisi agar konflik antar-perangkat ditolak tanpa menulis data setengah jadi.

PGlite memakai skema dan migrasi PostgreSQL yang sama untuk development serta tes integrasi terisolasi. `docker-compose.yml` menyediakan PostgreSQL lokal; deployment harus memakai PostgreSQL persisten melalui `DATABASE_URL`. `pnpm db:migrate` menerapkan migrasi dan `pnpm db:reset` mereset database lokal yang diizinkan. Alur `/api/import-local` hanya mengimpor data localStorage satu kali, memetakan ID ke akun baru, dan membiarkan sumber lokal sebagai cadangan.

Shared View menghasilkan token acak yang hanya dikirim saat dibuat; database menyimpan hash SHA-256, batas kedaluwarsa, pencabutan, dan pilihan akun. Endpoint publik mengembalikan data yang sudah difilter tanpa ID akun tersembunyi dan memberi respons 404 seragam untuk token tak valid, kedaluwarsa, atau dicabut. Email reset/verifikasi dan pilihan paket masih adapter demo; pembatasan laju saat ini disimpan per proses dan perlu penyimpanan bersama sebelum skala multi-instance.

## Layout dan identitas visual

`src/components/layout/page.tsx` menyediakan `Page` dan `Section` untuk lebar konten, gutter, dan ritme bagian. Pola `Money` dan `ListGroup` menyediakan nominal tabular dan daftar transaksi dalam satu permukaan. `AppShell` memakai definisi tunggal `main-nav-items.ts`: navigasi bawah untuk layar di bawah 640px dan sidebar 256px mulai 1024px. Gutter bertambah pada tablet, sedangkan konten lebar dibatasi 1200px. Halaman fokus memakai lebar maksimum 760px. Token warna, ukuran, radius, elevasi, serta gerak berada di `src/styles/tokens.css`; arah visual aktif dijelaskan di `docs/design/ux3/direction-v3.md` dan `docs/design/design-system.md`.

Flowt AI memilih `FlowtModelId` dari registry `src/features/assistant/models.ts`. Dalam mode API, `ApiAssistantClient` mengirim riwayat terbatas ke `/api/assistant`; server memilih Gemini atau mock. SDK dibungkus di `src/server/ai/client.ts`, sementara prompt, tool, dan schema ekstraksi ada pada modul terpisah. Kunci dan pemilihan model hanya dibaca server.

## Peta folder

```text
src/
  app/                 App Router, route groups onboarding/main/focus/dev
  components/
    ui/                 primitif UI tanpa logika bisnis
    charts/             pembungkus client-side Recharts
    patterns/            pola komposisi lintas fitur
    layout/              Page/Section, shell, navigasi, stub halaman
    illustrations/       ilustrasi vektor Flowt
    dev/                 galeri komponen untuk development
  data/
    auth/                 interface AuthClient dan adapter local
    repositories/        interface dan local adapter
    seed/                institutions, categories, demo, business demo
  domain/               types, schemas, perhitungan murni; `business/` berisi jurnal dan laporan usaha
  features/              UI, hooks, dan logika per fitur
    auth/                 form login/daftar, lupa kata sandi, hooks
    home/                 ringkasan saldo, akun, shortcut, transaksi terbaru
    accounts/             daftar, form, detail, saldo dan aktivitas akun
    transactions/         daftar/filter/detail, form manual, hapus dan urungkan
    expenses/             tren dan breakdown pengeluaran per kategori/akun/merchant
    budget/                total bulanan, alokasi kategori, saran, dan detail pengeluaran
    onboarding/           alur perkenalan produk
    business/             shell, workspace, form dan laporan Flowt Bisnis
  i18n/                  pesan id/en, terjemahan inline, hydrator locale, dan nama kategori
  lib/                   format uang, tanggal, random
  providers/             provider React Query dan repository
  stores/                state UI Zustand
  styles/                design tokens CSS
tests/e2e/               Playwright smoke, galeri, dan route produksi
docs/design/
  reference/              screenshot fitur dan alur
  audit/                  inventaris, laporan, serta capture visual UX-1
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

Bahasa Indonesia (`id`) adalah default SSR. `LocaleHydrator` membaca cookie `flowt-locale` setelah hidrasi, mengatur `<html lang>`, lalu merender ulang subtree UI saat locale berubah; ini menghindari ketidakcocokan hidrasi. Preferensi tetap disimpan melalui repository dan cookie. Pesan kamus berada di `src/i18n/id.ts`/`en.ts`, string inline di `src/i18n/inline.ts`, dan nama kategori bawaan memakai ID stabil pada `src/i18n/category-names.ts`.
- Ikon institusi adalah aset statis lokal di `public/institutions/`, terdaftar per lisensi pada `src/lib/institution-logo-manifest.json`, dan ditampilkan melalui resolver/komponen bersama. Aset tanpa lisensi tervalidasi memakai fallback monogram. `scripts/download-institution-logos.ts` mengambil hanya entri CC0 saat dijalankan manual; aplikasi tidak meminta aset logo dari jaringan saat runtime.
- Route privat diarahkan ke onboarding atau login ketika sesi belum tersedia. Pengaturan menyediakan logout demo.
- `(main)` memakai bottom navigation pada layar kecil dan sidebar mulai 1024px.
- `(focus)` untuk `/add`, `/assistant`, dan `/accounts/new`, tanpa navigasi utama.
- Route fitur berikutnya tersedia sebagai stub sesuai nomor fase di tabel fase `AGENTS.md`.
- `/dev/components` hanya untuk pratinjau desain selama development.
- `/dev/directions` hanya untuk pratinjau desain selama development, menampilkan Home dan Tambah transaksi dengan tiga varian UX-3: `bank-green`, `leaf`, dan `forest`.
- `/dev/home-preview` hanya untuk memeriksa state loading/error/empty Home selama development.
- `/dev/transactions-preview` hanya untuk memeriksa state loading/error/empty daftar transaksi selama development.
- `/dev/expenses-preview` hanya untuk memeriksa state loading/error/empty pengeluaran selama development.
- Shell Bisnis memakai `BrandSwitch` sebagai satu-satunya pemilih konteks Pribadi/Bisnis; nama workspace tetap terlihat di header. `BottomNav` menerima tujuan Bisnis dengan pola dan lima slot yang sama seperti Pribadi. UI memakai komponen bersama `Page`, `Section`, `Money`, `MoneyInput`, `SelectField`, dan `DateField`. Label sumber jurnal dilokalkan pada tampilan saja, tanpa mengubah data domain atau ekspor.
- Home Bisnis menampilkan sheet pemilih workspace melalui nama usaha saat ada beberapa bisnis. Kontak dan produk/jasa memakai dialog untuk pembuatan dan daftar yang dapat dicari/filter; data tetap melalui hook dan repository bisnis yang sudah ada.
- Halaman Flowt AI Bisnis menggunakan adapter jawaban skrip yang membaca dataset workspace aktif dan menautkan jawaban angka ke jurnal/laporan. Baris percakapan memakai komponen presentasi `ChatMessage` yang sama dengan Flowt AI Pribadi; adapter Bisnis tidak menulis data, dan composer finansial bisnis tetap memerlukan aksi serta konfirmasi pengguna di layar terkait.
- `/biz/new` membuat workspace bisnis; `/biz/[bizId]/*` membaca repository local bisnis terpisah. `src/data/repositories/business.ts` memakai key `flowt:biz:v1`; tidak berbagi saldo, transaksi, atau API dengan Pribadi kecuali alur owner-flow dan pindah transaksi yang dikonfirmasi.
- Jurnal dan laporan bisnis berada di `src/domain/business/`; setiap jurnal disimpan sebagai baris debit/kredit integer seimbang dan mutasi finansial menggunakan adapter bisnis terpisah. Integrasi bersama Pribadi berada di `src/data/repositories/business-hooks.ts`.

## PWA dan offline

`src/app/manifest.ts` menghasilkan manifest dari metadata Next.js, dan ikon Flowt
orisinal bersumber dari `public/icons/flowt-mark.svg`. `public/sw.js` hanya
terdaftar pada build produksi. Service worker hanya menyimpan halaman offline,
ikon, dan aset build statis yang pernah dimuat. Navigasi selalu meminta jaringan;
ketika offline, halaman statis `public/offline.html` tampil. API, HTML privat,
data Next.js, URL Shared View penerima, serta localStorage tidak pernah masuk
cache service worker.

Saat versi worker baru menunggu, UI menampilkan pemberitahuan Bahasa Indonesia;
pengguna memilih muat ulang untuk berpindah versi. Dalam development, worker
dinonaktifkan dan cache shell lama dibersihkan agar HMR tetap bekerja.

## Batas berikutnya

Fase 2–13 menyiapkan shell, domain, fitur produk, desain responsif, aksesibilitas, dan PWA. Fase 14 menambahkan database, autentikasi server, Route Handlers, repository API, serta impor data lokal. Fase 15 menambahkan Gemini; Fase 16 mencakup E2E akhir, audit keamanan, dan deployment.

## Flowt AI dan upload (Fase 11)

`/assistant` memakai satu `AssistantChat`; tab AI dan Upload berada di `/add`. Kontrak `AssistantClient` dipertahankan. `ApiAssistantClient` mengirim riwayat terbatas ke `/api/assistant`; provider server memilih `gemini` atau `mock`. Hanya `src/server/ai/client.ts` yang membungkus SDK `@google/genai`. Interactions API memakai `store: false`, stream SSE, prompt di `prompts.ts`, serta tool baca dan proposal di `tools.ts`. Model tidak menerima transaksi penuh; tool membaca data domain ber-scope `userId` sesi. Tidak ada tool tulis.

Proposal transaksi, transfer, budget, dan setoran target disimpan di `ai_drafts` dengan pemilik dan kedaluwarsa 24 jam. PATCH mengubah proposal yang tervalidasi; POST `/api/assistant/drafts/:id/confirm` menulis lewat transaksi DB setelah konfirmasi, dan mengembalikan hasil yang sama saat dipanggil ulang. POST `/reject` menolak draf. Penghapusan semua data ikut menghapus draf serta kuota upload.

`LocalDocumentParser` membaca CSV secara lokal dan memuat SheetJS 0.20.3 secara dinamis untuk XLS/XLSX. `/api/assistant/upload` menerima JPEG/PNG/WebP dan PDF setelah validasi magic bytes, batas 8/15 MB, batas PDF 30 halaman, serta deteksi password. Bytes hanya berada di memori request dan dikirim inline ke Gemini; tidak memakai Files API dan tidak disimpan. Receipt/statement divalidasi dengan Zod, nomor rekening dibatasi empat digit, rekonsiliasi saldo ditampilkan, serta baris ganda ditandai sebelum review. Kuota upload bulanan dan harian disimpan di `ai_upload_quota`. `/api/imports` menulis batch dalam satu transaksi dan `import_batches` membuat retry idempoten. Setiap transaksi membawa `source: "upload"` dan `importBatchId`.

`/add/review` mengumpulkan transaksi impor dalam satu operasi repository. Statement wajib meminta akun tujuan. Parsing file dan duplikat berada di `src/features/upload/`; tombol Ubah pada draf chat mempertahankan `serverDraftId`, mengirim perubahan dengan PATCH, lalu mengonfirmasi draf itu setelah form manual disimpan.

Folder tambahan: `src/features/assistant/` (kontrak, adapter, provider, tools, UI), `src/features/upload/` (parser, store, UI), dan `tests/fixtures/uploads/` (file sintetis). Route `/assistant`, `/add?tab=ai`, `/add?tab=upload`, dan `/add/review` sudah aktif.
