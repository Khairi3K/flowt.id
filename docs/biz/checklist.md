# Checklist BIZ-1

Status per 14 Desember 2026. Tandai selesai hanya setelah bukti implementasi dan verifikasi tersedia.

## Langkah

| Langkah | Status | Bukti / sisa |
|---|---|---|
| L-1 Skill & custom skills | done | 12 skill pihak ketiga baru terkunci SHA dan ditinjau; 3 skill Flowt khusus dibuat. `harden`/`onboard` tidak tersedia terpisah di sumber, batasannya tercatat di log skill. |
| L0 Baseline, fitur, pajak, spesifikasi, ADR | done | Typecheck/lint/unit baseline lulus; build memberi peringatan PGlite; E2E baseline 93 lulus, 2 gagal lama, 1 skip. Sumber pajak resmi dicatat di `tax-assumptions.md`. |
| L1 IA, personas, istilah, alur individu, arah visual | done | Dokumen `ia.md`, `personas-flows.md`, `glossary.md`, `individual-integration.md`, `direction-biz.md`. |
| L2 Token, komponen, galeri, kontras | done | Memakai token Flowt tanpa palet baru; dashboard dan form mengikuti shell/token yang ada. Sweep 20 route lulus axe critical/serious serta overflow 360/390/768/1280 untuk route utama. |
| L3 Domain, seed, repository, hooks, tes | done | Domain jurnal/laporan, seed dua usaha, key `flowt:biz:v1`, adapter local, hooks, dan tes tersedia; penyimpanan terpisah dari Pribadi. |
| L4 Shell, switcher, wizard, empty/demo, integrasi pribadi | done | Shell, switcher/deep link, wizard, empty/demo/clear, Home chip/kartu, setoran/prive dan pemindahan transaksi sudah lulus E2E. |
| L5 Beranda bisnis | done | Dashboard empat KPI, saldo kas, tindakan tertunggak, setup empty state; capture 360/390/768/1280 dan axe lulus. |
| L6–L12 Transaksi, laporan, akuntansi, integrasi individu | doing | Penjualan tunai, faktur, pembayaran, biaya/tagihan, laporan tertaut, jurnal pembalik, periode, kas, COA, kontak, item, owner-flow dan move tersedia. Rekonsiliasi kas, jurnal manual, dan laporan per tipe belum berfungsi. |
| L13–L15 Pajak, AI tiruan, tim/izin | doing | Pajak berlabel estimasi dan bersumber, AI skrip bersumber, undangan demo/peran pembaca; otorisasi nyata belum ada di frontend. |
| L16–L17 Responsif, a11y, i18n, screenshot, audit, final gates | doing | 20 route diuji axe dan overflow; 8 route punya screenshot 360/390/768/1280, 20 route pada 390. Loading/error/no-results/tanpa izin belum tercakup menyeluruh; full gates dan pass akhir belum dijalankan. |

## Layar × state

Status `todo` sampai tampilan tersedia, state diuji, dan bukti screenshot disimpan.

| Route | Loading | Kosong | Error + retry | Normal | Data banyak | No results | Tanpa izin |
|---|---|---|---|---|---|---|---|
| `/biz/new` | n/a | n/a | n/a | done | n/a | n/a | n/a |
| `/biz/[id]` | todo | done | todo | done | done | n/a | n/a |
| `/biz/[id]/sales` dan `/sales/new` | todo | done | todo | done | done | done | n/a |
| `/biz/[id]/purchases` dan `/purchases/new` | todo | done | todo | done | done | todo | n/a |
| `/biz/[id]/cash` dan `/cash/reconcile` | n/a | done | n/a | done | done | n/a | n/a |
| `/biz/[id]/contacts`, `/items` | n/a | done | n/a | done | done | n/a | n/a |
| `/biz/[id]/reports`, `/reports/[type]` | n/a | done | n/a | done | done | n/a | n/a |
| `/biz/[id]/accounting/*` | n/a | done | n/a | done | done | n/a | n/a |
| `/biz/[id]/tax` | n/a | n/a | n/a | done | n/a | n/a | n/a |
| `/biz/[id]/ai`, `/ai/review` | n/a | n/a | n/a | done | n/a | n/a | n/a |
| `/biz/[id]/team`, `/plan`, `/settings`, `/more` | n/a | n/a | n/a | done | done | n/a | n/a |

## Flows

| Flow | Status | Evidence |
|---|---|---|
| F1 Create workspace | done | E2E wizard, jurnal modal awal seimbang, axe; screenshot 390 dan Home 360/390/768/1280. |
| F2 Cash sale | done | E2E mencatat Rp175.000 dan memeriksa jurnal tetap seimbang. |
| F3 Invoice, partial/full payment | done | E2E draf → terbitkan → bayar sebagian → lunas; total jurnal seimbang. |
| F4 Overdue invoice | done | E2E menemukan invoice lewat jatuh tempo dari seed demo. |
| F5 Expense + receipt draft | doing | Biaya menyimpan nama berkas nota saja; bytes tidak disimpan/diunggah; parser/review nota belum dibuat. |
| F6 Vendor bill payment | done | E2E membuat dan melunasi tagihan pemasok, jurnal menutup utang. |
| F7 Owner contribution/withdrawal | done | E2E membuktikan setoran/prive menulis ke dua repository dan tidak masuk laporan pendapatan/pengeluaran; cek ringkasan akun dan total harian ikut dikecualikan. |
| F8 Report → source → AI | done | E2E laporan menaut ke jurnal dan jawaban AI tiruan mengambil laba dari jurnal. |
| F9 Close and lock period | done | Tanggal kunci disimpan; E2E membuktikan posting kas ditolak pada periode terkunci. |
| F10 Invite/read-only role | done | E2E undangan demo; permission helper menolak viewer mengelola tim. |
| F11 Move transaction | done | E2E memindah sumber Pribadi menjadi draf bisnis, mengonfirmasi satu jurnal, dan memastikan sumber ditandai agar tidak dihitung dua kali. |
| F12 Workspace/deep link/reload | done | E2E berpindah ke Studio Lentera dan mempertahankan deep link setelah reload. |
| F13 Empty/demo load/clear | done | E2E empty state, seed demo, hapus key bisnis terpisah, lalu redirect ke Pribadi. |
| F14 English/Indonesian | done | E2E cookie `flowt-locale=en` mengganti dashboard dan switcher ke English. |
| F15 Switch accounting mode | done | E2E menyimpan mode Akuntansi dan menampilkan menu accounting/periode. |

## Domain invariants and audits

- [x] Every saved journal has ≥2 one-sided integer lines and balances (repository schema + unit tests).
- [x] Assets = liabilities + equity for seeded workspaces; report and domain tests pass.
- [x] Income statement net result equals revenue less expenses; unit/E2E report tests pass.
- [x] Receivable and payable aging equals open balance totals; domain tests pass.
- [x] Cash movement calculation and seed opening balance are covered by domain tests.
- [x] `owner_flow` is excluded from personal activity, summaries and business cashflow; unit/E2E tests pass.
- [x] Business dates are local Jakarta `YYYY-MM-DD`; money parsing and journal schema require safe integers.
- [ ] `id`/`en` parity passed; pseudo-locale, reduced-motion and all error/permission states remain to verify.
- [x] Responsive screenshot evidence and contact sheet: `docs/design/screens/biz/coverage/`; axe has zero critical/serious violations on 20 routes.
- [x] Personal integrations are limited to explicit owner-flow/move paths; scoped brand sweep for `src`, `scripts`, `public`, `docs`, AGENTS/README returned `[]`.

## Sisa cakupan yang diketahui

- F5: biaya menyimpan nama berkas nota lokal, tanpa bytes, preview, OCR, atau draf review.
- `/cash/reconcile`, `/sales/recurring`, `/reports/[type]`, `/purchases/[billId]`, jurnal manual, pengelolaan stok, plan dan shared view masih halaman ringkasan/placeholder.
- Tim/invite dan peran hanya demo sesi; tidak ada identitas anggota atau otorisasi server pada BIZ-1.
- Matriks screenshot tidak memiliki “before” untuk route bisnis baru; route tersebut belum ada sebelum pekerjaan ini.
