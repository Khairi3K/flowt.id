# Progres flowt.id

## Backend Rust (berjalan; mulai 2027-01-02)

- Owner mengubah rencana Fase 14 dari Next.js/Drizzle/Better Auth ke backend Rust pada branch `feat/backend-rust`; frontend tetap Next.js.
- Inventaris awal: 18 route handler di `src/app/api/` (assistant, auth, conversations, data, demo, imports, onboarding, settings, shared view, plan); tidak ada Server Actions. `proxy.ts` mengawal route halaman berdasarkan cookie. Env server ada di `src/server/env.ts`; layanan di `src/server/{auth,authz,db,ai}/`.
- Adapter frontend yang teridentifikasi: `Repository` dengan `LocalRepository` dan `ApiRepository`; `BusinessRepository` hanya mempunyai `LocalBusinessRepository`; `AuthClient` mempunyai local/API; `AssistantClient` mempunyai mock/API. Pemilihan adapter memakai `NEXT_PUBLIC_REPOSITORY_MODE`.
- Git sebelum perubahan: branch `feat/biz-ui`, remote `origin` mengarah ke GitHub; working tree memiliki `.tmp-biz1-skill-review/` dan `.worktrees/` untracked yang dibiarkan. Branch kerja dibuat `feat/backend-rust`.
- Rust 1.100.1, Cargo 1.100.1, Docker 29.9.2 tersedia; `gh` belum terpasang. `.gitignore` mengabaikan `.env.example` karena pola allowlist lama tidak meng-root path; dibetulkan dan `backend/target/` ditambahkan.
- ADR 0008 memilih axum 0.8.9, tokio 1.55.1, sqlx 0.9.1, serde 1.x, tracing 0.1, utoipa 6.0.0; versi diverifikasi dari docs.rs. SQLx 0.9.1 mensyaratkan Rust 1.94.0.
- Tahap berikut: kerangka Cargo dan skema OpenAPI, lalu migrasi auth/data/business/assistant, adapter, test PostgreSQL, CI, commit/push, dan PR.

## Fase 0 — selesai (2026-12-08)

- `AGENTS.md` dan `README.md` tersedia sebelum pekerjaan skill.

## Fase 1 — selesai (2026-12-08)

- Memasang 33 skill project-local untuk Codex di `.agents/skills/` dan mencatat sumber, SHA, lisensi, serta hasil review di `docs/skills.md`.
- Menambahkan `.gitignore`, lock sumber `skills-lock.json`, aturan `.agentignore`/`.claudeignore`, tabel skill yang diselaraskan, dan aturan Anti-yapping §16.
- Mendaftarkan MCP REA pada konfigurasi Codex pengguna. Setup memakai Node 24.22.1 sementara karena Node sistem 26.10.0 belum memenuhi versi minimum REA.
- Versi lingkungan: Node 26.10.0, npm 11.19.1, pnpm 10.12.4, Python 3.14.7, Codex CLI 0.166.0. Alias `python3` Windows tidak berfungsi; perintah Python dijalankan dengan `python`.

## Fase 2 — selesai (2026-12-08)

- Scaffold Next.js App Router, TypeScript strict, Tailwind v4, pnpm, token warna, shell responsive, route stub fase 3–12, PWA manifest, dan font Plus Jakarta Sans.
- Fondasi domain, localStorage repository, data demo deterministik enam bulan untuk lima akun, daftar institusi, i18n id/en, Zustand, dan fungsi uang/tanggal/budget/saldo beserta unit test.
- Sembilan crop referensi, ADR stack, dokumen arsitektur, design system awal, matriks fitur, dan konfigurasi Playwright/Vitest.
- Versi stack utama: Node 26.10.0, pnpm 10.12.4, Next 16.5.1, React 19.3.1, TypeScript 6.0.3, Tailwind 4.3.5.
- Verifikasi: typecheck, lint, build, unit 15/15, E2E 2/2. Screenshot 390×844 dan 1280×800 tersimpan di `docs/design/screens/phase-02/`; sweep brand pada `src/` dan `public/` bersih.
- Fondasi Fase 2 dan design system Fase 3 tersedia dalam commit `dee95f6`.

## Fase 3 - selesai (2026-12-08)

- Menambah token warna semantik dan 12 kategori, skala teks, kontrol/ikon, radius, bayangan, dan gerak; utility Tailwind v4 memetakan semua token.
- Membuat 18 primitif UI Radix dan 16 pola lintas fitur, papan angka nominal opsional, dua ilustrasi vektor orisinal, serta gallery-only route `/dev/components` yang menampilkan halaman not-found di produksi (status HTTP 200 karena App Router streaming).
- Menambahkan 36 section galeri (seluruh komponen dan dua komposisi seeded), 36 screenshot pada 390x844 dan 36 screenshot pada 1280x800.
- Kontras: 30 pasangan WCAG 2.2 AA lulus (0 gagal); Axe serious/critical: 0; brand sweep `src/` dan `public/`: bersih.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (26/26), `pnpm build`, `pnpm test:e2e` dan `pnpm test:e2e:production`.
- Perbandingan spesimen visual menghasilkan skor layout 19.9 (akun) dan 27.1 (transaksi); spesimen belum merupakan halaman produk lengkap. Detail gambar dan perbedaan ada di `docs/design/screens/phase-03/diff/`.
- Paket baru: Radix UI, Sonner, dan axe-core/playwright; rincian versi dicatat di ADR stack.

## Fase 4 - selesai (2026-12-08)

- Membuat empat langkah onboarding dengan ilustrasi vektor orisinal, Skip/lanjut, indikator langkah, dan status selesai yang persisten.
- Menambahkan `/onboarding`, `/masuk`, `/daftar`, `/lupa-password`; form React Hook Form + Zod, login demo, simulasi lupa kata sandi, dan copy Bahasa Indonesia/English.
- Menambahkan `AuthClient` lokal dan hooks TanStack Query; penyimpanan hanya berisi profil/sesi dan flag onboarding. Password tidak disimpan; digest kredensial registrasi hanya hidup dalam memori proses mock.
- Menjaga route privat dengan guard, mengarahkan halaman auth saat sesi aktif ke `/home`, dan menyediakan logout di Pengaturan.
- Menambah unit test schema, routing, adapter auth, serta E2E auth termasuk onboarding, demo login, registrasi, error, logout, sesi reload, axe, dan viewport 360–1440px. Screenshot 390×844 tersimpan di `docs/design/screens/phase-04/`.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (34/34), `pnpm build`, `pnpm test:e2e` (8/8), `pnpm test:e2e:production` (1/1); sweep brand `src/` dan `public/` bersih.
- Paket form: React Hook Form 7.93.0 dan @hookform/resolvers 7.0.12.

## Fase 5 — selesai (2026-12-08)

- Mengganti stub `/home` dengan sapaan berbasis sesi, saldo gabungan IDR, kurs bertanggal untuk akun asing, pemasukan/pengeluaran bulan ini, carousel akun, pintu masuk fitur, dan empat transaksi terbaru.
- Memakai repository lokal melalui hooks TanStack Query; login demo memuat seed bila akun belum ada. Pengaturan menyediakan kontrol muat/kosongkan data demo dengan konfirmasi.
- Menambah perhitungan domain dan unit test untuk konversi uang integer, saldo akun/gabungan, ringkasan bulan tanpa transfer, budget termasuk pergantian bulan/hari terakhir, dan tagihan terdekat.
- Menambah loading skeleton, error/retry, empty state, route pratinjau state development, tes komponen, dan E2E untuk alur demo, clear/reload, navigasi, axe, serta viewport 360/390/768/1024/1440.
- Screenshot state Home 390×844: `docs/design/screens/phase-05/`. Diff layout terhadap `04-home.png`: skor 18.4 (berbeda; clone terukur 22% lebih tinggi). Home menampilkan transaksi seeded alih-alih ilustrasi empty pada referensi.
- Verifikasi: typecheck, lint, unit 46/46, build, E2E 11/11, E2E produksi 1/1; brand sweep `src/` dan `public/` bersih.
- Keputusan: komponen budget dan tagihan tidak ditampilkan karena blok tersebut tidak terdapat pada screenshot Home; domainnya tetap dites sesuai aturan produk.

## Fase 6 - selesai (2026-12-08)

- Membuat `/add` untuk pengeluaran, pemasukan, transfer, dan pembayaran tagihan; form memvalidasi nominal integer, akun, kategori, merchant/catatan, dan tanggal lokal Jakarta. Pembayaran tagihan ditautkan lewat `billId`, menandai tagihan lunas, dan mengurangi saldo hanya melalui satu transaksi.
- Membuat `/accounts`, `/accounts/new`, dan `/accounts/[id]` dengan saldo terhitung, ringkasan pemasukan/pengeluaran, aktivitas akun, edit, konfirmasi hapus, dan perlindungan akun yang masih dirujuk. Akun baru langsung tersedia di Home dan form transaksi.
- Memperluas validasi domain, parsing uang presisi integer, hook repository/query untuk mutasi, serta unit dan komponen test. Transfer lintas mata uang ditolak sampai aturan konversinya tersedia; mata uang akun dikunci setelah akun dirujuk transaksi/tagihan.
- Screenshot responsif disimpan di `docs/design/screens/phase-06/`. Viewport 360, 390, 768, 1024, dan 1440 diuji; Axe serious/critical lulus. Diff layout terhadap referensi: transaksi 18.0, tambah akun 16.1; clone 21% lebih tinggi. Brand sweep `src/` dan `public/` bersih.
- Verifikasi: typecheck, lint, unit 65/65, build, E2E Fase 6 9/9, suite E2E penuh 20/20 (2 worker), dan E2E produksi 1/1.
- Tanpa paket baru. Fase 7 tetap berikutnya; daftar/detail transaksi belum dibangun.

## Fase 7 - selesai (2026-12-08)

- Mengganti stub `/transactions` dan `/transactions/[id]` dengan daftar berkelompok per tanggal Jakarta, total bersih harian IDR, detail transaksi semua jenis, pencarian, filter jenis/akun/kategori/rentang tanggal, chip yang bisa dilepas, dan parameter URL tervalidasi.
- Menambahkan pagination repository 20 item per halaman melalui TanStack Query, loading/error/empty/no-results, preview state development, serta screenshot 390×844 di `docs/design/screens/phase-07/`.
- Menambahkan aturan domain update, delete, dan restore. Form edit memakai form Fase 6 dan jenis transaksi terkunci. Perubahan menginvalidasi data Home, akun, daftar, dan detail.
- Menambah transfer serta merchant kosong deterministik pada seed tanpa mengubah urutan generator acak; test seed memastikan ketiga jenis dan merchant kosong tersedia.
- Keputusan hapus: transfer dan biaya admin tertaut dihapus/dipulihkan bersama; pembayaran tagihan membuat tagihan kembali belum dibayar saat dihapus; transaksi yang merujuk akun yang telah hilang tetap dapat dibaca dan dihapus, tetapi tidak dapat diedit. Toast Urungkan berlaku 5 detik.
- Pemeriksaan responsif 360, 390, 768, 1024, dan 1440px, serta Axe serious/critical lulus. Detail ditumpuk di layar sempit agar judul dan tombol aksi tetap terlihat. Referensi tidak memiliki halaman daftar/detail tersendiri; komposisi diturunkan dari design system Fase 3 dan baris transaksi pada screenshot laporan Fase 2.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, unit 81/81, `pnpm build`, E2E penuh 32/32 (2 worker), E2E produksi 1/1; brand sweep `src/` dan `public/` bersih.
- Utang teknis: pagination lokal masih membaca `AppData` dari localStorage untuk tiap halaman sebelum memotong hasil; implementasi API Fase 14 perlu mendorong filter dan limit ke query backend. Preview state daftar hanya tersedia saat development.
- Tanpa paket baru. Fase 8 berikutnya.

## Fase 8 - selesai (2026-12-09)

- Mengganti stub `/expenses` dengan pemilih bulan, total periode, tren enam bulan, filter akun, serta rincian donat dan daftar per kategori/akun/merchant. Filter URL membuka `/transactions` untuk periode dan baris terkait; transfer tidak dihitung dan biaya transfer tetap masuk sebagai expense terpisah.
- Agregasi murni di `src/domain/expense-analytics.ts`: rentang bulan (termasuk tahun kabisat), saldo/persentase integer dengan largest remainder, mata uang gabungan IDR, bucket enam bulan, pengelompokan irisan di bawah 4% ke `Lainnya`, serta perbandingan periode dengan keadaan `Baru` atau `—` jika periode sebelumnya nol.
- Recharts 3.11.3 dibungkus client-only di `src/components/charts/`. Ringkasan screen reader dan daftar data tersedia; animasi grafik mati. Ditambahkan state loading/error/empty serta route preview khusus development.
- Seed menambahkan transaksi Spotify USD bulanan di akun Wise supaya alur kurs dan filter satu akun asing terisi. Ini mengunci mata uang akun tersebut karena kini memiliki riwayat; unit test akun diperbarui memakai akun tanpa aktivitas untuk kasus ganti mata uang.
- Viewport 360/390/768/1024/1440 tidak overflow; E2E juga memastikan kolom total dan rincian berdampingan pada desktop 1280. Screenshot 390x844 untuk kategori, akun USD, merchant USD, loading, error, dan empty ada di `docs/design/screens/phase-08/`.
- Diff layout terhadap `02-expenses.png`: skor 9.8 (berbeda, tinggi layar clone 20.1% lebih kecil setelah normalisasi lebar); referensi menunjukkan chart donat besar tanpa shell produk, sedangkan flowt memakai navigasi aplikasi. Perbedaan dicatat untuk pass desain Fase 13.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, unit 93/93, build produksi, E2E Fase 8 7/7, E2E penuh 39/39 (2 worker), E2E produksi 1/1; brand sweep `src/` dan `public/` bersih.
- Fase 9 (Budget) tetap berikutnya. Tidak ada implementasi backend.

## Fase 9 — selesai (2026-12-09)

- Mengganti stub `/budget` dengan total bulanan, sisa dan sisa aman per hari, insight status, prompt Flowt AI, alokasi kategori terurut, serta baris tanpa kategori. `/budget/[budgetId]` menampilkan transaksi yang masuk ke alokasi; hapus alokasi memindahkan limit dan pengeluarannya ke kelompok tanpa kategori.
- Model domain menjaga total = seluruh alokasi + limit tanpa kategori, mengabaikan pemasukan/transfer, mengonversi mata uang asing ke IDR, mendukung status on-track/watch/over, salin bulan, saran rata-rata tiga bulan penuh, dan ambang 80/100%. Mutasi total, alokasi, salin, saran, edit, dan hapus melalui repository/TanStack Query.
- Keputusan model ada di `docs/adr/0002-budget-model.md`. Key localStorage naik dari `flowt:data:v1` ke `flowt:data:v2`; data lama dipertahankan, kategori duplikat dijumlahkan, dan total dinaikkan bila perlu agar alokasi lama tidak berkurang. Key v1 disimpan sebagai cadangan sampai pengguna mengosongkan data.
- Seed deterministik kini berisi total dan lima alokasi aktif berstatus beragam, belanja tanpa kategori, serta budget tiga bulan sebelumnya. Fixture referensi: Rp1.000.000, tanpa transaksi/alokasi, dengan tanggal E2E 8 Desember 2026.
- Aksesibilitas axe di overview/detail/dialog tambah alokasi dan layout tanpa overflow pada 360, 390, 768, 1024, 1280, dan 1440px. Screenshot ada di `docs/design/screens/phase-09/`. Diff ke `03-budget.png`: 19,1 (berbeda), clone ~20% lebih tinggi; perbedaan utama shell aplikasi dan pemilih bulan dibanding crop referensi. Rinciannya dan audit unslop ada di `budget-review.md`.
- Verifikasi: typecheck, lint, build, unit 106/106, E2E penuh 45/45; brand sweep `src/` dan `public/` bersih. Tanpa paket baru.
- Keputusan: karena profil belum memiliki mata uang dasar pilihan, budget dan saran disimpan dalam IDR. Integrasi prompt AI tetap memakai halaman stub dan dilanjutkan di Fase 11.
- Fase 10 (Laporan keuangan, Tagihan, Target) dirangkum di bagian berikutnya.

## Fase 10 — selesai (2026-12-09)

- Mengganti stub `/reports`, `/bills`, dan `/targets`; menambah detail `/bills/[billId]`. Laporan memiliki filter bulan/rentang kustom dan akun, pemasukan/pengeluaran/arus kas bersih, rincian kategori, tren enam bulan Recharts, dan posisi aset/liabilitas/saldo bersih dengan tanggal kurs.
- Agregasi laporan murni di `src/domain/financial-report.ts`; transfer dikecualikan, biaya admin tetap termasuk pengeluaran, filter akun memakai mata uang akun, gabungan memakai IDR, saldo posisi keuangan dihitung dari transaksi.
- CRUD tagihan memakai RHF + Zod. Status diturunkan dari transaksi. Pembayaran terhubung dengan `billId` dan `billDueDate`, hanya membuat satu pengeluaran lalu memajukan jadwal; tanggal jangkar menahan 31→Februari→31 Maret. Detail menampilkan riwayat pembayaran. Menghapus pembayaran dan mengurungkan mengembalikan jadwal tanpa potongan saldo terpisah.
- CRUD target dan setoran memakai `goalContributions`. **Keputusan:** setoran hanya penanda alokasi, tidak membuat transaksi atau mengubah saldo akun. Progress, sisa, status tercapai/tenggat, dan kebutuhan bulanan dihitung di `src/domain/goals.ts`.
- Seed demo memuat lima tagihan (Internet rumah, listrik, streaming, BPJS, Netflix) dan dua target realistis. Normalisasi localStorage mempertahankan data Fase 6 lama, mengonversi `savedMinor` menjadi kontribusi awal, dan menghapus flag `paid` dari model dengan metadata transaksi.
- Bottom navigation lima slot sudah penuh dan referensi laporan menampilkan tab Budget/Bills/Target; tab tersebut menjadi pintu masuk ke `/budget`, `/bills`, `/targets`. Referensi khusus Tagihan dan Target tidak tersedia, sehingga layar mengikuti shell dan pola komponen Flowt.
- Screenshot 390×844: `docs/design/screens/phase-10/`; perbandingan `/reports` dengan `09-financial-report.png` menghasilkan layout 19.2 (berbeda, clone ~20% lebih tinggi, terutama karena shell aplikasi dan kontrol filter). E2E mengecek tanpa overflow di 360, 390, dan 768px serta axe serious/critical.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (116/116), `pnpm build`, E2E penuh (48/48), E2E Fase 10 (3/3), sweep brand `src/` dan `public/` bersih.
- Tanpa paket baru. Fase 11 (Flowt AI chat tiruan + alur Upload) berikutnya.

## Fase 11 - selesai (2026-12-09)

- Menambahkan adapter `AssistantClient` tiruan yang mengalirkan teks/kartu, kontrak tool dengan konversi Gemini FunctionDeclaration, konteks minim data, persona Flowt AI, kuota 10 pesan per hari Jakarta, dan repository percakapan demo.
- Tool aktif: akun, transaksi/riwayat, ringkasan periode, status budget, draf transaksi, draf budget, simulasi tabungan, daftar tagihan, draf tagihan, dan daftar target. Aksi yang mengubah data tetap menunggu tombol Simpan.
- Pengurai cepat mengenali nominal Indonesia, tanggal Jakarta, akun, kategori, merchant, pemasukan, dan pengeluaran. Draf chat diedit lewat store yang sama dengan form Manual.
- `/add?tab=ai`, `/assistant`, dan `/add?tab=upload` berbagi satu komponen chat serta tab transaksi yang menahan state. Riwayat percakapan dapat dibuka, diubah nama, dan dihapus; prompt Budget dikirim sekali dan URL dibersihkan.
- Upload CSV/XLS/XLSX diparse lokal, file asing membuka pemetaan kolom, duplikat berdasarkan tanggal/nominal/akun tidak terpilih, dan impor batch dapat dibatalkan. PDF/gambar hanya menampilkan draf demo. File tidak dikirim ke server.
- Pilihan SheetJS CE 0.20.3 dari tarball resminya dicatat di `docs/adr/0004-upload-parsing.md`; implementasi Excel dimuat dinamis dan berlisensi Apache-2.0.
- Screenshot 390x844/360/768/1280 dan layar review/pemetaan ada di `docs/design/screens/phase-11/`. `imgdiff.py` membandingkan chat dan Upload pada 390x696; score layout masing-masing 21.0 dan 13.6, verdict `different` (perbedaan terbesar ada pada posisi hero chat dan komposisi kartu upload; detail diff disimpan bersama screenshot). Audit unslop: tidak ada gradien/glow, emoji menu, atau ikon campuran; mascot Flowt menjadi elemen utama, palet tetap token, dan copy ringkas.
- Brand sweep `src/` dan `public/` bersih. Fase 10 terdeteksi selesai saat Langkah 0 sehingga tool tagihan/target tidak dilewati.
- Verifikasi fase: typecheck dan lint lulus; unit 144/144; build lulus; E2E penuh 63/63 (15 skenario Fase 11); Axe serious/critical nol; cek 360/768px tanpa overflow.
- Fase 12 berikutnya. Belum ada panggilan Gemini atau pengunggahan berkas ke layanan eksternal; integrasi real tetap Fase 15.

## Fase sisipan UX-1 — selesai (2026-12-09)

- Arah visual pilihan **Teras Arus**: hijau hutan dan kertas hangat, IBM Plex Sans + IBM Plex Mono. Selisih hue primary dari biru lama 63°; aksi utama bukan kuning. Referensi kini dipakai sebagai daftar fitur dan alur, bukan target visual.
- Menyatukan token dan layout melalui `Page`/`Section`, shell HP/tablet/desktop, navigasi bawah/sidebar, pola daftar dan nominal, grafik, form, dialog, empty/loading state, ilustrasi, serta galeri komponen. Semua route dan perilaku lama tetap tersedia.
- Audit seluruh route dan state, screenshot sebelum/sesudah, sembilan pembanding `imgdiff.py`, contact sheet, sweep token, serta hasil kontras disimpan di `docs/design/audit/`.
- Verifikasi UX-1: 144 unit test; typecheck, lint, build, dan E2E 63 skenario lulus; layout audit 136 pasangan route/viewport tanpa overflow, teks terpotong, target kecil, overlap, temuan axe, atau nilai computed style di luar token; 33 pasangan warna lolos AA.
- Reduced motion lulus. CPU 4× mencatat dua long task, tidak ada yang melewati 200 ms. Lighthouse tidak tersedia di lingkungan ini.
- Batas audit: capture `lang="en"` hanya mengganti atribut bahasa dokumen; UI belum menerapkan pemilihan bahasa secara menyeluruh. Laporan merinci hal ini dan perbedaan metode detektor baseline.
- Fase 12 tetap berikutnya; UX-1 tidak memulai implementasinya.

## Fase sisipan UX-2 — selesai (2026-12-09)

- Mengubah arah visual dari hijau hutan/kertas hangat ke hijau bank `#126B49` pada permukaan putih/abu dingin, sesuai pilihan owner. Eksplorasi `bank-green`, `cobalt`, dan `graphite` ada di prototipe; radius tema diseragamkan ke token 8/12/16/20px. Font tetap IBM Plex Sans; nominal memakai angka tabular sans.
- Merombak hierarki Home, nominal, pencarian/jenis transaksi, serta komposer Flowt AI. Composer kini satu permukaan, auto-grow tanpa resize, tombol kirim/stop eksplisit, saran horizontal, kuota dekat input, dan akses lampiran ke Upload. Chat tetap memakai adapter tiruan dan data lewat repository.
- Memperbaiki minimum grid/flex di detail Budget dan ukuran target ikon. Home menampilkan saldo, akun, ringkasan dan transaksi secara berurutan; transaksi dan kartu chat berbagi komponen baris/uang.
- Menambahkan capture 390px untuk layar utama dan 11 state chat, contact sheet yang dapat diregenerasi dengan `scripts/make-ux2-contact-sheets.py`, diff layout Home/Chat terhadap screenshot referensi, rubric 8 layar, simulasi inspeksi 5 detik, audit, benchmark, log skill, dan checklist perangkat fisik di `docs/design/ux2/`.
- Audit Playwright final: 245 pasangan route/viewport (320, 360, 390, 430, 768, 1280, 1920px); 0 overflow, elemen di luar viewport, clipping teks, target <44px, overlap fixed/nav, pelanggaran axe, atau nilai radius/jarak terukur di luar skala. CLS maksimum route produk <0,1; prototipe dev `/dev/directions` mencatat 0.1397 dan tidak mewakili route produk.
- Verifikasi final: `pnpm typecheck`, `pnpm lint`, `pnpm test` 146/146, `pnpm build`, `pnpm test:e2e` 66/66, `pnpm test:e2e:layout` 245 pasangan, `pnpm design:check`, dan sweep brand `replica-brand` bersih.
- Layout diff referensi lama: Home 18.1 dan Chat 10.0 (`different`) karena referensi berupa crop tanpa shell Flowt; hasil bukan sasaran penyalinan trade dress. Tidak ada paket npm atau skill tambahan.
- Batas audit: inspeksi lima detik adalah heuristik screenshot, bukan studi partisipan. `last30days` query tertahan gate plan host, jadi bukan riset runtime; pencarian web dipakai untuk benchmark produk. Keyboard, safe-area, gestur Back dan screen reader perangkat fisik belum diuji.
- Fase 12 tetap berikutnya; UX-2 tidak memulai implementasi Fase 12.

## Fase sisipan UX-3 — selesai (2026-12-09)

- Arah visual aktif **Arus Zamrud**: primer hijau OKLCH hue 157°, permukaan putih/abu-dingin, IBM Plex Sans + IBM Plex Mono. Jarak hue ke biru foto owner sekitar 50°. `bank-green`, `leaf`, dan `forest` bisa dicoba di `/dev/directions`; Flowt tetap memakai simbol, bentuk, aset, kata, dan susunan sendiri.
- Menambah hero bermotif alir, ringkasan rekening berlapis, banner tagihan, 15 ilustrasi menu SVG orisinal, navigasi hijau dengan tombol Tambah menonjol, serta SelectSheet/DateField/MonthField kustom. Route dan aksi produk tetap tersedia; biaya tambahan tidak ada.
- Merapikan Home, Tambah, Chat, transaksi, akun, Budget, Pengeluaran, Laporan, Tagihan, Target, Premium, Pengaturan, Recap, dan Bantuan. Menu chat menutup setelah aksi/Escape/klik luar; kartu AI memakai nama akun/kategori serta tanggal lokal; composer, label, dan kontrol kalender konsisten. Seed GoPay tidak minus dan budget memakai nominal bulat.
- Flowt AI tetap memakai adapter lokal. Picker menampilkan Flowt 4.5 gratis serta 5.0/5.1 Premium; state terkunci mengarah ke Premium. Ini hanya gerbang pratinjau klien: validasi tier, kuota, entitlement dan pemetaan model wajib ditegakkan server pada Fase 14/15. Key Gemini tidak digunakan di UX-3.
- 390px screenshots semua route ada di `docs/design/ux3/after/screens/390/`; capture chat termasuk kosong, mengetik, streaming, offline, draft, tersimpan, data, error, kuota, pesan panjang, viewport 390×420, tablet/desktop dan picker model. Contact sheet: `docs/design/ux3/after-contact-sheet.png`, `docs/design/ux3/chat-contact-sheet.png`; aset 1×/3× di folder `after/`.
- Saringan layout memeriksa 315 pasangan route/viewport (320, 360, 390, 430, 768, 1024, 1280, 1440, 1920): nol overflow, elemen di luar viewport, teks terpotong, target sentuh kecil, overlap fixed/nav, konten tertutup, atau temuan axe; CLS maksimum 0,049. Satu jarak `3px` terukur berasal dari margin `auto` hasil pemusatan bilah nav pada viewport tablet, bukan nilai yang ditulis di komponen.
- Verifikasi UX-3: `pnpm typecheck`, `pnpm lint`, `pnpm test` 149/149, `pnpm build`, `pnpm test:e2e` 67/67, E2E produksi 1/1, audit layout 315 pasangan, `pnpm design:check`, kontras 11/11 AA, sweep brand `src/` dan `public/` bersih. CPU 4×: dua long task (117ms dan 153ms), nol di atas 200ms. Screenshot web sudah ditinjau; safe-area, keypad, gestur Back, keyboard asli dan screen reader tetap perlu cek di HP fisik.
- `last30days` query tertahan gerbang plan host; ringkasan pada `skill-log.md` mencatat batas itu dan sumber riset publik yang dipakai. Tidak memasang skill atau paket baru. UX-3 tidak memulai Fase 12; fase berikutnya tetap Fase 12.

## Fase sisipan UX-4 — selesai (2026-12-09)

- Menguji Plus Jakarta Sans, Manrope, DM Sans, dan IBM Plex Sans pada komponen nyata 390px. Memilih Plus Jakarta Sans; alasan, SIL Open Font License 1.1, pemuatan self-hosted saat build, dan angka `tnum` tercatat di [`ADR 0005`](adr/0005-typography.md). IBM Plex Mono dihapus dari bundle.
- Memoles Flowt AI full-screen dengan `100dvh`, safe-area/visual viewport, composer di bawah, pemisah tanggal, avatar Flowt, sapaan natural, tombol pesan terbaru, state mengetik, serta picker model berbentuk sheet di HP dan popover dekat chip di layar lebar. Aksesibilitas dialog, badge tier dan restore fokus diuji. Tier model tetap gerbang klien; server perlu memvalidasi entitlement pada Fase 14/15.
- Home mendapat tombol bantuan/pengaturan/logout berlabel, konfirmasi logout, dan toast; logout hanya menghapus sesi dan tidak menyentuh data demo. Header halaman memakai headset. Navigasi menampilkan “Biaya” di bawah 400px dan “Pengeluaran” mulai 400px; aria-label tetap “Pengeluaran”.
- Merapikan banner dan ringkasan Home, isi Bahasa Indonesia, format tooltip tren, sumbu chart, budget, chip filter dan kolom pencarian transaksi. Satu pemetaan kategori menyediakan ikon konsisten. Seed menambahkan gaji bulanan, Netflix berharga wajar di kategori Hiburan, dan budget tetap bulat.
- Capture 390×844 dan 430×932 ada di `docs/design/ux4/after/`, bersama chat 390×420 dan picker 390/1280. Baseline, temuan, spesimen font, dan contact sheet sebelum/sesudah disimpan di `docs/design/ux4/`. Audit layout dan verifikasi final tercatat setelah cek di bawah.
- Trade dress dijaga: gambar myBCA hanya inspirasi kerapian dan hierarki. Tidak memakai logo, palet, ikon, atau font BCA. Tidak ada paket baru, backend, atau panggilan Gemini.
- UX-4 selesai sebagai sisipan visual; Fase 12 tetap berikutnya dan belum dikerjakan.

### Verifikasi UX-4

- `pnpm typecheck`, `pnpm lint`, `pnpm test` (153/153), `pnpm build`, `pnpm test:e2e` (69 lulus, 1 baseline capture di-skip), `pnpm test:e2e:production` (1/1), `pnpm test:e2e:layout` (315 pasangan), dan `pnpm design:check`: lulus.
- Layout audit: nol overflow horizontal, elemen di luar viewport, teks terpotong, target <44px, overlap, konten tertutup, atau temuan Axe; CLS maksimum 0,0492. E2E chat mencakup picker 320/360/390/430/768/1280px, viewport 390×420, pilihan/locked/Escape/klik luar, fokus kembali, dan posisi popover.
- Sweep brand sesuai nama acuan proyek: bersih. Screenshot “sebelum/sesudah” diperiksa pada 390/430px dan contact sheet ada di `docs/design/ux4/before-after-contact-sheet.png`.
- Belum dites pada HP fisik: safe-area notch, keyboard asli saat chat, gestur Back, dan screen reader. Pemilik perlu mengecek kondisi perangkat tersebut.

### Sisipan UX-5 — sheet, navigasi Tambah, header Home, dan elevasi

- Root cause sheet bergeser berada di CSS global `.flowt-dialog`: `width: min(92vw, 32rem)` menimpa `w-full`. Pada lebar 390px sheet logout menjadi 358,8px dan menyisakan 31,2px di kanan. Model picker flex menjadi 395,6px dan melewati layar 5,6px karena ukuran intrinsik konten. `AlertDialog` memiliki aturan tersendiri `w-11/12` dan tetap berupa kartu mengambang. Aturan lebar kini berada di breakpoint/primitive bersama; dialog konfirmasi memakai sheet mobile edge-to-edge, safe-area bawah, dan scroll internal. Desktop tetap terpusat atau dekat pemicu.
- Tombol Tambah tetap 58px dengan label, ring solid memakai warna canvas, tebalnya 3px, tanpa bayangan blur. State tekan memakai skala singkat dan fokus keyboard memiliki outline solid; tes memeriksa reduced motion.
- Home hero mempertahankan pola kurva Flowt yang juga dipakai header Flowt AI. Strip saldo Home memakai aset SVG kedua dengan geometri diagonal lebih rapat dan kontras rendah; hero dan strip menggunakan bidang hijau solid yang sama agar tidak membentuk seam. Komponen header AI tidak diubah.
- Elevasi kartu memakai dua lapis netral tanpa spread. Primitive `Card` kini menerapkan elevasi level 1 dan garis batas; kontrol, baris daftar, tile, navigasi, dan ikon tidak memakai bayangan. `design:check` menolak nilai `box-shadow` langsung di luar token.
- Inventaris overlay, elevasi, dan skill ada di `docs/design/ux5/`. Screenshot baseline dan hasil ukuran 320×568, 360×740, 390×844, 430×932, 768×1024, serta 1280×800, crop Tambah DPR 1/2/3, dan contact sheet tersimpan di `docs/design/ux5/`. Perbandingan individual Home, logout, model picker, dan tombol Tambah diperiksa; header Flowt AI tidak menunjukkan perubahan visual.
- Catatan UX-5 saat itu: Fase 12 belum dimulai. Cek iOS/Android fisik untuk safe-area nyata dan picker native tetap perlu dilakukan.

### Verifikasi UX-5

- `pnpm typecheck`, `pnpm lint`, `pnpm test` (153/153), `pnpm build`, `pnpm test:e2e` (73 lulus, 1 baseline lama di-skip), `pnpm test:e2e:production` (1/1), dan `pnpm design:check`: lulus. E2E UX-5 khusus: 4/4.
- `pnpm test:e2e:layout`: lulus, 315 pasangan route/viewport; 0 overflow, elemen di luar viewport, target kecil, overlap fixed, teks terpotong, dan 0 temuan Axe (termasuk serious/critical).
- Sweep `replica-brand` bersih setelah menghapus nama acuan dari baris laporan UX-4 lama yang sebelumnya memicu hit palsu.
- Belum ada cek perangkat fisik untuk safe-area notch/keyboard OS/picker native. Tidak ada dependency baru atau integrasi backend.

### Lanjutan UX-5 — revisi Home

- Mengukur pola lama di browser: SVG `slice` ditambah offset/ukuran CSS di atas host dan path yang keluar dari viewBox membuat sapuan terpotong/bergeser. Sumber kurva bersama kini memenuhi host di Home, Flowt AI, promo, dan Premium pada 320–1920px.
- Menghapus motif SVG dari strip saldo dan aset khususnya. Dua stop hijau memakai token OKLCH beserta fallback hex; stop awal sedikit lebih terang dari hero. Hasil Chromium: kontras putih strip 4,89:1, kontras pola hero konservatif 7,51:1, selisih hue gradien 2,98°. Kartu setelah strip tetap putih.
- Mengubah ringkasan bulan menjadi dua baris grid: label sejajar di atas nilai sejajar. Assertion E2E memeriksa nilai di 320/360/390/430px.
- Diagnosis, keputusan visual, pengukuran, dan daftar screenshot tercatat di `docs/design/ux5/notes.md`; penggunaan skill lanjutan ada di `skill-log.md`.
- Verifikasi lanjutan: typecheck, lint, unit 153/153, build, E2E 74 lulus/1 baseline lama dilewati, layout 315 pasangan (0 temuan Axe/layout), E2E produksi 1/1, `design:check`, dan brand sweep lulus. Reduced motion tetap lulus; visual diperiksa sebelum/sesudah pada 390px dan sesudah pada 320/1920px, serta Flowt AI.
- Perubahan ini hanya melanjutkan sisipan UX-5; Fase 12 tetap berikutnya dan tidak dikerjakan.

## Fase 12 — selesai (2026-12-10)

- Menyelesaikan Weekly Recap, Shared View, Premium, Pengaturan, dan Pusat Bantuan pada repository lokal. Pengaturan menyediakan preferensi, serta muat/kosongkan data demo.
- Shared View menyimpan pilihan akun dan dapat dicabut; halaman penerima hanya menampilkan data yang dibagikan dalam mode baca.
- Verifikasi lanjutan Fase 12 mencakup alur E2E serta reload data demo; rincian commit ada di riwayat Git sebelum Fase 13.

## Fase 13 — selesai (2026-12-10)

- Menyatukan definisi navigasi bawah HP dan sidebar desktop. Tablet memakai gutter 24px dan grid kartu berpasangan; desktop memakai sidebar 256px dan konten hingga 1200px. Tampilan tetap satu kolom utama di HP.
- Memperbaiki target sentuh dan label aksesibel, pemulihan fokus pada dialog, akses keyboard, reduced motion, fokus terlihat, serta judul halaman Shared View saat navigasi klien. `/` kini meneruskan ke onboarding.
- Menambahkan manifest PWA berbahasa Indonesia, ikon Flowt 192/512/maskable/Apple, service worker produksi, shell offline, dan notifikasi update. Cache hanya mencakup shell/aset allowlist; API, data Next.js, Shared View penerima, dan data localStorage tidak di-cache. Service worker tidak aktif saat development.
- Screenshot baseline dan akhir untuk 28 route pada 360×740, 390×844, 768×1024, 1024×768, 1440×900, dan 844×390 ada di `docs/design/screens/phase-13/`.
- Audit layout: 380 pasangan route/viewport pada 10 ukuran layar; 0 overflow horizontal, target kecil, teks terpotong, elemen di luar viewport, fixed overlap, atau temuan Axe. Audit kontras AA ada di `docs/design/audit/phase-13-contrast.md`.
- Lighthouse 13.8 mobile pada onboarding: Performance 93, Accessibility 100, Best Practices 96, SEO 100. Sinyal PWA (manifest, ikon, standalone, service worker, offline shell) diverifikasi melalui E2E produksi.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (160/160), `pnpm build`, E2E lengkap (83 lulus, 1 baseline lama dilewati), E2E produksi (2/2), audit layout, `pnpm design:check`, dan brand sweep: lulus.
- Memperbaiki asumsi test transfer admin yang bergantung pada urutan transaksi; kini test mencari biaya melalui `relatedTransactionId`.
- Belum diuji pada perangkat fisik untuk safe-area notch, keyboard OS, dan picker native. Data tetap lokal tiruan; sinkronisasi/backend berada pada Fase 14.

## Fase 14 — selesai (2026-12-11)

- ADR [`0002-backend`](adr/0002-backend.md) menetapkan Route Handlers Next.js, PostgreSQL, Drizzle ORM, Better Auth, dan PGlite untuk dev/test karena daemon Docker tidak tersedia. Versi: Better Auth 1.7.30, Drizzle ORM 0.45.4, drizzle-kit 0.31.11, PGlite 0.6.3, postgres.js 3.4.11; stack Next.js 16.5.1.
- Menambahkan 17 tabel beserta migrasi Drizzle, foreign key, index, check constraint, skrip migrate/reset, konfigurasi env Zod, dan `.env.example`. Saldo dihitung dari transaksi; nominal tetap integer.
- Auth email/kata sandi memakai Better Auth dengan cookie sesi httpOnly, cek sesi di proxy dan setiap endpoint privat, rate limit dasar, validasi Zod, batas ukuran body, error terstruktur, dan header keamanan. Reset/verifikasi email masih mock karena provider email belum disiapkan.
- Menambahkan API profil, data, demo, impor local, settings, plan, assistant quota, percakapan, dan Shared View. Mutasi data finansial memakai transaksi DB dan revision check; batas paket dicek di server. Plan Premium masih simulasi tanpa pembayaran.
- `ApiRepository` dipilih lewat `NEXT_PUBLIC_REPOSITORY_MODE`; `LocalRepository` tetap tersedia. Impor local satu kali tervalidasi dan menolak duplikasi; hook mempertahankan kontrak yang sama. Suite kontrak menjalankan kalkulasi yang sama di kedua adapter dan membandingkan hasil finansial.
- Shared View menggunakan token acak yang hanya ditampilkan saat dibuat; server menyimpan hash, menerapkan masa aktif 30 hari, pencabutan, pembatasan laju, `noindex`, dan penyaringan data sebelum respons publik. Uji keamanan Shared View lulus.
- Service worker melewati `/api/*` dan halaman privat. Build produksi membuat 41 halaman dan mencakup route API sebagai dinamis. `pnpm audit` bersih setelah override `esbuild` rentan ke 0.25.12.
- Verifikasi final: typecheck, lint, unit 168/168, integration 6/6, kontrak repository 5/5, E2E lengkap 83 lulus/1 baseline lama dilewati, API E2E 1/1, E2E produksi 2/2, build, `pnpm audit`, migrasi, `db:generate` tanpa perubahan, serta sweep brand: lulus.
- Audit secret: `.env.local` terabaikan Git dan nilai key persis tidak ditemukan di repo, client bundle, atau riwayat. Pemindaian prefix luas memiliki satu kecocokan tak terkait pada dataset skill UI.
- Docker/PostgreSQL layanan belum dijalankan di mesin ini; dev dan integration memakai PGlite. Rate limiter masih in-memory per proses; email, entitlement Premium, dan pembayaran masih mock. Gemini tidak dipanggil pada fase ini.

## Fase 15 — selesai (2026-12-11)

- ADR [`0003-gemini-integration`](adr/0003-gemini-integration.md) menetapkan SDK `@google/genai` 3.9.0, model `gemini-4-hydrogen`, Interactions API untuk SSE/function calling, dan structured output untuk receipt/statement. SDK hanya diimpor modul server-only; mode default tetap mock bila key tidak dipakai.
- `/api/assistant` memvalidasi sesi, request/riwayat, kuota harian dan burst, lalu stream SSE. Konteks model hanya berisi tanggal Jakarta, akun, dan kategori; tool baca memakai data domain server-side. Proposal disimpan ke `ai_drafts`, tidak menulis sebelum POST `/confirm`; PATCH edit, POST `/reject`, isolasi pemilik, expiry, dan konfirmasi idempoten tersedia.
- Parser nominal deterministik mendukung format Indonesia, nominal dibenturkan dengan hasil model, dan tanggal relatif diberi tanda peringatan bila meragukan/masa depan. Kategori hasil parser tetap mengikuti ID kategori yang telah dinamespace oleh backend.
- `/api/assistant/upload` memeriksa sesi, magic bytes, ukuran, jumlah halaman dan PDF terenkripsi sebelum pengiriman inline. Struk/statement memakai schema Zod; rekening hanya menyimpan empat digit terakhir. Rekonsiliasi gagal tidak memilih baris otomatis. Import statement mewajibkan akun; batch disimpan atomik melalui `/api/imports` dan tabel `import_batches` membuat retry idempoten.
- Kuota chat gratis 10/hari; ekstraksi dokumen 3/bulan dan 3/hari untuk Gratis, 30/bulan dan 10/hari untuk Premium. Burst limit berlaku per user. PWA tidak meng-cache `/api/assistant*`. Fixture sintetis dan skrip pembuat ada di `tests/fixtures/ai/` dan `scripts/generate-ai-fixtures.mjs`.
- Verifikasi final: `pnpm typecheck`, `pnpm lint`, `pnpm test` (186/186), `pnpm test:integration` (9/9), `pnpm test:e2e:api` (3/3), `pnpm test:e2e` (83 lulus, 1 baseline lama dilewati), `pnpm build`, `pnpm audit` (tanpa kerentanan), `pnpm design:check`, migrasi dan brand sweep: lulus. Build exit 0 dan menghasilkan 44 halaman.
- Tes live Gemini dijalankan dengan skrip opt-in; berakhir gagal di permintaan chat dengan HTTP 503 meski retry satu kali. Karena itu ekstraksi gambar/PDF live dan evaluasi akurasi kalimat belum terverifikasi; konfigurasi lokal tetap memakai provider mock. Tidak ada file/perintah yang menampilkan key.
- Utang untuk tahap lanjutan: konfirmasi ketersediaan/quota model di provider, evaluator akurasi live, PostgreSQL produksi, email, penyimpanan rate limit multi-instance, dan audit keamanan akhir.

## Utang teknis

- Mode local masih memakai autentikasi tiruan dan tidak mempersist kredensial pendaftaran; mode API memakai sesi Better Auth. Pengiriman email verifikasi/reset perlu provider sebelum produksi.
- Rate limiter saat ini per proses, sehingga perlu penyimpanan bersama untuk deployment multi-instance. Paket Premium belum terhubung ke pembayaran dan hanya simulasi.
- Produksi membutuhkan PostgreSQL terkelola; PGlite hanya fallback lokal/dev/test. Perlu backup, monitoring, dan uji migrasi di lingkungan deploy pada Fase 16.
- Galeri production dirender sebagai halaman not-found tetapi Next App Router mengirim status HTTP 200 untuk response streaming.
- Restart Codex agar skill project-local dan MCP REA dimuat ulang.
- Beberapa repo sumber Vercel/OpenReview tidak menyediakan file LICENSE pada checkout; lisensi MIT dinyatakan di metadata atau README dan dicatat di `docs/skills.md`.
- Pratinjau state Home hanya tersedia saat development; galeri production tetap not-found dengan status HTTP 200 akibat streaming App Router.
- `npx anti-yapping doctor --target .` memverifikasi file dan hash, tetapi tetap gagal pada pemeriksaan nama karena CLI 0.2.18 mewajibkan `hahahah-terse`; skill project memakai nama folder dan frontmatter `anti-yapping` sesuai prompt.


## Sisipan UX-4 (lanjutan) — masih berlangsung (2026-12-11)

- Menambah katalog kategori bawaan 32 pengeluaran/10 pemasukan, ID stabil, ikon/kelompok, migrasi LocalRepository/API dan picker bersama; commit kategori `cbd9093`.
- Preferensi bahasa `id`/`en` tersimpan di repository, cookie dan `<html lang>`; nama kategori, format tanggal, parsing cepat dan prompt Flowt AI mengikuti locale. Batch perbaikan melengkapi terjemahan 227 string inline dan cakupan route produk.
- Memperbaiki beberapa temuan kategori, akun, chat, navigasi, Home, transaksi, ikon dan banner; tes E2E terpilih ada di `tests/e2e/ux4-*.spec.ts`.
- Inventaris 35 route, ledger temuan, register slop, checklist dan generator coverage tersedia di `docs/design/ux4/`. Matriks sebelum/sesudah lengkap: 35 route × 4 lebar × 2 locale × 2 fase = 560 sel, 0 hilang dan 0 duplikat. Rubrik visual 35 route sudah dinilai. Audit layout/Axe mencakup 380 pasangan route/viewport pada 10 ukuran: 0 overflow, elemen di luar layar, clipping, target kecil, fixed overlap, pelanggaran Axe, atau jarak spacing non-token; CLS maksimum 0,0518.
- Screenshot awal kosong untuk Home, Transaksi, Pengeluaran, Budget, dan Akun direkam dalam id/en oleh E2E; contact sheet tersedia di `docs/design/ux4/first-run/`.
- Status UX-4 tetap belum selesai karena varian visual A/B belum diuji. Pseudo-locale `xx` tersedia lewat `?lang=xx`.
- Lanjutan: label bottom-nav/sidebar/aksesibilitas dan bulan pada MonthSwitcher mengikuti locale langsung; `tests/e2e/locale.spec.ts` memastikan navigasi serta nama bulan English sebelum reload. E2E penuh: 95 lulus, 1 baseline capture sengaja dilewati.
- Lanjutan: Help center memiliki 10 artikel/topik dalam `id` dan `en`; Rekap Mingguan melokalkan label, plural dan tanggal serta memakai nama kategori locale. Legal bilingual masih perlu ditinjau.

## Sisipan batch perbaikan (bukan fase) — selesai (2026-12-13)

- Item 1–2: logo Flowt bersama menggantikan mark lama dan tombol tambah utama membuka alur Manual; screenshot serta Axe pada lebar 360/390/768 tersedia di `docs/design/screens/batch-5/`.
- Item 3: reproduksi Playwright membuktikan `namamu siapa?` jatuh ke jawaban `assistantGeneralHelp`; matcher identitas kini memberi jawaban Flowt AI yang sesuai. Reproduksi dan screenshot ada di `docs/design/screens/batch-5/assistant/`.
- Item 4: pipeline logo institusi memakai manifest per lisensi, komponen resolver, dan fallback monogram. Sandbox memblokir unduhan jaringan (WinError 10013), jadi 46 institusi tetap monogram; perintah unduh laptop tercatat di §9 `AGENTS.md`.
- Item 5: 227 string inline diberi terjemahan Inggris; locale juga mencakup Flowt AI, tanggal, grafik, navigasi dan pilihan kategori. E2E menyisir 17 route pada 390px dan 7 route pada 360/768; Axe tanpa temuan serious/critical. Screenshot sebelum/sesudah tersedia di `docs/design/screens/batch-5/i18n/`.
- Verifikasi item: typecheck dan lint lulus; unit 206/206; locale E2E 3/3; coverage 35 route/560 screenshot cells, 0 missing, 0 reused, 0 unscored; sweep brand bersih.
- Gate final dua kali: typecheck, lint, unit 206/206, build exit 0 dengan 44 halaman (warning PGlite saat prerender), dan E2E 95 lulus, 1 baseline capture sengaja dilewati, 0 gagal. Build/E2E juga mencatat fallback font karena jaringan sandbox; UX-4 tetap terbuka khusus keputusan visual A/B.

## Sisipan BIZ-1 — berlangsung (2026-12-14)

- Tiga skill Flowt Bisnis dibuat (`flowt-biz-domain`, `flowt-biz-ux`, `id-tax-guardrails`) dan 12 skill domain pihak ketiga ditambahkan dengan sumber SHA terkunci. Dua skill yang tidak tersedia secara terpisah (`harden`, `onboard`) dan peringatan dependency checker tercatat di `docs/design/biz/skill-log.md`.
- Dokumen spesifikasi, IA, persona/alur, istilah, peta fitur, asumsi pajak bersumber, integrasi Pribadi, arah visual, baseline, checklist, dan ADR workspace tersedia di `docs/biz/`, `docs/design/biz/`, dan `docs/adr/0007-business-workspace.md`.
- Domain jurnal/report, seed dua workspace, repository local `flowt:biz:v1`, wizard, shell/switcher, form kas/faktur/tagihan/biaya, kontak/item, laporan, jurnal pembalik, pajak, AI tiruan, tim demo, setoran/prive, dan pemindahan transaksi tersedia. Snapshot yang korup kini menghasilkan error tanpa mengganti data menjadi kosong; repository menolak jurnal tak seimbang.
- Integrasi `owner_flow` dikecualikan dari aktivitas akun, ringkasan pribadi, dan laporan bisnis. Pindah transaksi memakai draf dan konfirmasi supaya satu sumber tidak dihitung dua kali. Screenshot route ada di `docs/design/screens/biz/coverage/` dan checklist rinci di `docs/biz/checklist.md`.
- Baseline sebelum perubahan: typecheck/lint lulus, unit 206/206, E2E 93 lulus/2 gagal lama/1 skip; build exit 0 dengan peringatan PGlite. Setelah implementasi, semua 11 E2E BIZ lulus, 20 route lolos axe critical/serious dan tidak overflow pada 390px; 8 route juga diperiksa 360/768/1280px. Tes unit terbaru 227/227 lulus sebelum penguatan validasi repository.
- Perbaikan UI/UX: `BrandSwitch` dan shell/nav disatukan dengan Pribadi; home bisnis memakai motif Flowt dan label aktivitas lokal; kontrol form, nominal, tanggal, chat/model picker, tautan cepat, status, dan label jurnal mengikuti pola shared/id-en. Aturan domain, repository, dan efek simpan tidak diubah.
- Hasil capture: 38 route × 2 locale × 4 viewport = 304 screenshot matrix; axe critical/serious 0 dan overflow 0. Perbandingan before/after route yang sudah ada dan overview route disimpan di `docs/design/biz1/montage/`; rubric, findings, dan checklist diperbarui.
- Gate lengkap pertama: `typecheck`, `lint`, unit 230/230, `build`, `design:check`, brand sweep bersih, dan E2E 109 lulus/1 capture baseline UX-4 dilewati. Build exit 0; log prerender masih mencetak peringatan inisialisasi PGlite dan `localStorage` yang sudah ada. Putaran verifikasi terakhir dijalankan lagi setelah semua dokumen ini diperbarui.
- BIZ-1 UI/UX selesai. Cakupan di luar brief visual tetap seperti semula: F5 menyimpan nama berkas nota saja; rekonsiliasi kas, faktur berulang, laporan per tipe, jurnal manual, invite, dan peran masih placeholder/demo. Screenshot owner untuk feedback visual tidak ditemukan; tidak ada feedback yang direka.

## Sisipan BIZ-2 — rombak UI/UX Flowt Bisnis (selesai; 2026-12-14)

- UI Bisnis dibangun ulang mengikuti pola visual Pribadi, dengan navigasi bersama, home usaha berstate, daftar penjualan/pembelian, composer, laporan, serta layar pendukung. Model domain, repository, API, pajak dan efek simpan/hapus tidak diubah.
- Pemilih workspace tersedia pada nama usaha saat terdapat lebih dari satu bisnis; kontak dan produk/jasa kini mendukung pencarian, filter dan dialog pembuatan.
- Bukti visual: 38 route × 2 locale × 4 viewport menghasilkan 304 screenshot di `docs/design/biz2/after/matrix/`; artefak tiap langkah dan audit prinsip, five-second, grayscale, rubric, montage, serta slop ada di `docs/design/biz2/`.
- Dua putaran verifikasi lengkap lulus: `pnpm typecheck`, `pnpm lint`, `pnpm test` (235/235), `pnpm build` (exit 0), `pnpm test:e2e` (masing-masing 117 lulus, 1 capture baseline UX-4 dilewati, 0 gagal), `pnpm design:check`, dan replica-brand sweep bersih. Verifikasi kedua mengikuti skill `verification-before-completion`.
- E2E mencakup Axe pada layar yang berubah, regresi Pribadi, seluruh alur bisnis, dan matriks 38 route × 2 locale × 4 viewport; masing-masing putaran menghasilkan 304 screenshot. Peringatan PGlite saat prerender build tidak menggagalkan build; PGlite tidak terinisialisasi di konteks static generation.
- Keputusan: enam screenshot feedback owner yang dirujuk brief tidak tersedia, jadi tidak diklaim sebagai bahan yang diperiksa. Bahasa antarmuka tetap mematuhi label "Muat data contoh" yang diwajibkan oleh BIZ-2 §6.10 dan AGENTS.md §7.
- Checklist tahap 8 selesai di `docs/phase-biz2-checklist.md`; R18–R19 ditambahkan pada ledger temuan. Implementasi, tes, dan bukti utama tercatat pada commit `5c4b02b`; checkpoint dokumentasi ini menjadi commit penutup.

## Sisipan UX-5 — layout, Flowt AI, robot, dan perbaikan onboarding (selesai; 2026-12-15)

- Sistem kanvas/permukaan, bingkai 480px, dock mengambang, templat route, Home Pribadi/Bisnis, daftar/laporan satu kolom, empty state, onboarding T7, dan halaman Flowt AI baru selesai mengikuti feedback UX-5. Asset robot di `public/brand/robot/` dipakai tanpa perubahan; arah Home A dipilih dan dicatat di `docs/design/l2/decisions.md`.
- Screenshot sebelum/sesudah lengkap untuk 40 route × 3 viewport × 2 locale × 2 fase. Contact sheet, perbandingan, paritas, grayscale, blur, rubric, template map, temuan L1–L10, dan catatan 5 detik ada di `docs/design/l2/`.
- Sapuan browser mengunjungi semua route aplikasi dan 30 state Bisnis dalam `id/en` untuk sesi aktif dan kosong. Tidak ada `pageerror`, `console.error`, request gagal, atau respons HTTP error tak terduga; 404 token Shared View invalid adalah perilaku yang disengaja.
- Akar banner onboarding adalah request sesi opsional yang membuat mutation lokal gagal. Progres kini hanya disimpan lokal sebelum sesi; sinkronisasi terjadi setelah daftar/login. Alur API lengkap mencapai Home.
- Database PGlite `.data/flowt` memiliki WAL rusak (`invalid checkpoint record`). Data lama disimpan utuh di `.data/flowt-corrupt-wal-20261215` (1.112 file; 62.167.916 byte), database standar dimigrasikan ulang, dan inisialisasi Drizzle/PGlite ditunda sampai query pertama agar worker build tidak beradu membuka direktori.
- Verifikasi akhir: typecheck, lint, `design:check`, unit 236/236, E2E 118 lulus/1 baseline capture UX-4 dilewati/0 gagal, API onboarding 200 sampai `/home`, dan build exit 0. Build tidak lagi mencatat error PGlite; tersisa peringatan eksperimental Node terkait `localStorage` saat prerender.
- Screenshot owner `02-onboarding-error.png` tidak ditemukan; error direproduksi dengan simulasi HTTP 500 untuk endpoint sesi. Catatan lengkap ada di `docs/fix-onboarding-error.md`.


## Sisipan BIZ-4 — Copilot lembar kerja (selesai; 2026-12-15)

- Menghadirkan chat Flowt AI Business dengan onboarding workbook, sumber, AgentSteps, DiffCard, jawaban tabel, chip sumber, konflik, persetujuan tulis eksplisit, perlindungan sel terisi, dan undo. Pusat serta detail workbook/link memuat SheetPreview dan tautan dari laporan/Bagan Akun.
- State fixture deterministik dan persisten lokal, tanpa integrasi provider, jaringan eksternal, perubahan repository finansial, skema database, kontrak API, atau perubahan domain. Galeri `/dev/copilot-states` tersedia hanya di development.
- Bukti visual, motion, grayscale/blur, keputusan, temuan C1–C10, prinsip CP1–CP9, rubrik, checklist, dan uji lima detik dicatat di `docs/design/copilot/`. Rilis mencatat penggantian fixture dan audit provider sebagai pekerjaan sebelum integrasi.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (243/243), `pnpm build` (47 route), `pnpm design:check`, E2E BIZ-4 (3/3), dan regresi terpilih F13/BIZ-2 (3/3) lulus.
- E2E gabungan dihentikan saat memasuki audit matriks lama 38 route × 4 viewport × 2 locale karena menulis ulang bukti screenshot BIZ-1 yang sudah berubah di working tree; tidak dihitung sebagai suite penuh. Tidak ada temuan aksesibilitas serious/critical pada state Copilot yang diuji.
- Follow-up sebelum backend: putuskan provider/integrasi dan izin organisasi, token server-side, locking/konflik, pemetaan COA tahan perubahan, kuota paket, retensi audit, dan opsi ekspor .xlsx offline.


## Sisipan BIZ-3 ? visual Business (berjalan; commits 36fcd7d, dcdea91, 3401734)

- Home Business mendapat hero full-bleed berisi saldo 48px, grafik scrub harian 7/30/90, ticker, hide balance, collapse saat scroll, gerak reduced-motion, ringkasan masuk/keluar, aksi, carousel, AI bust, bento, dan aktivitas. Frame desktop 480px serta token scoped `[data-app="business"]` membatasi gaya ke Business.
- Penjualan/Pembelian mendapat ringkasan status; form cepat Business memakai keypad angka; Kas & Bank, Menu, list, report, dan surface Copilot mengikuti token Business. Tidak ada aturan persetujuan atau penulisan BIZ-4 yang diubah.
- Bukti Home 3 putaran 390/1280, state Baru/Berjalan/Padat untuk 38 route x 4 viewport x 2 locale (912 capture), Personal saat ini, dan bukti Copilot ada di `docs/design/biz3/`. Axe critical/serious 0 pada Home dan seluruh route/state di 390px. E2E BIZ-3 8/8, BIZ-4 3/3, matriks 3 state 912 capture (tiap state 1/1 lulus; sekitar 8 menit per state).
- Verifikasi lulus: `pnpm typecheck`, `pnpm lint`, `pnpm test` (246/246), `pnpm build` (47 route), `pnpm design:check`; brand sweep `src/` bersih. E2E BIZ-3/BIZ-4 11/11. CPU 4x scroll: satu long task 109ms, CLS 0.
- BIZ-3 belum memenuhi seluruh gate. Matriks penuh 38 route x 4 viewport x 2 locale x 3 state (912 capture, overflow 0, Axe serious/critical 0 pada seluruh route/state 390px); visual audit penuh Copilot, leak/radius/border sweep penuh, bundle delta, dan pixel parity Personal belum lengkap. Baseline UX-5 tidak sama konten/tanggal dengan capture saat ini; code BIZ-3 tidak mengubah komponen Personal atau nilai token global. Detail faktur/kontak yang sebelumnya kosong sudah diperbaiki dan diuji melalui tautan daftar (K12). Checklist aktif: `docs/phase-biz3-checklist.md`.
- Workspace contoh tetap Studio Lentera. Screenshot owner tidak tersedia. K1-K10 pada Home sudah ditutup dengan bukti; inventaris Copilot dan rubric mencatat gap yang tersisa.
