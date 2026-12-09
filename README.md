# flowt.id

Aplikasi manajemen keuangan pribadi untuk mencatat saldo, pemasukan, pengeluaran, budget, tagihan, dan target tabungan dari semua rekening bank, e-wallet, dan dompet tunai dalam satu tempat. Dilengkapi asisten AI (Flowt AI) untuk mencatat transaksi lewat chat dan konsultasi keuangan.

> **Status:** Fase 11 selesai; pass visual UX-1, UX-2, dan UX-3 selesai. Fase 12 berikutnya. Progres detail ada di [`docs/progress.md`](docs/progress.md).

---

## Fitur

Fitur dibangun ulang dari alur aplikasi keuangan personal dengan nama, aset, dan copy milik flowt sendiri.

| Area | Fitur | Fase |
|---|---|---|
| Onboarding | Carousel 5 slide, masuk dengan Apple / Google / email (tiruan di fase frontend) | 4 |
| Home | Sapaan, sisa saldo bulan ini, total saldo, pemasukan vs pengeluaran, sembunyikan saldo, kurs per tanggal, menu cepat, transaksi terbaru | 5 |
| Akun | Tambah akun dari daftar bank, e-wallet, investasi, lainnya; saldo dan riwayat terpisah per akun; multi mata uang | 6 |
| Catat transaksi | Pengeluaran, pemasukan, transfer antar akun, tagihan; kategori, merchant, catatan; duplikat transaksi sebelumnya; "Tambah lagi" | 6 |
| Transaksi | Daftar per tanggal, cari, filter akun/kategori/jenis, detail dan edit | 7 |
| Pengeluaran | Total per bulan, grafik 6 bulan, rincian per kategori / akun / merchant | 8 |
| Budget | Budget bulanan per kategori, sisa budget, saran sisa per hari, budget tanpa kategori | 9 |
| Laporan | Laporan bulanan, pemasukan vs pengeluaran, tab Transaksi / Budget / Tagihan / Target, unduh | 10 |
| Tagihan | Tagihan berulang, pengingat jatuh tempo, tandai lunas | 10 |
| Target | Target tabungan dengan progres dan tenggat | 10 |
| Flowt AI | Chat untuk mencatat transaksi, melihat riwayat, simulasi rencana keuangan, menyusun budget | 11 (UI), 15 (Gemini) |
| Upload | Upload file transaksi (PDF/Excel), foto struk, pilih dari galeri, tempel file | 11 (UI), 15 (AI) |
| Weekly Recap | Ringkasan mingguan pola keuangan | 12 |
| Shared View | Berbagi tampilan keuangan dengan pasangan/keluarga | 12 |
| Premium | Halaman paket premium (tiruan) | 12 |
| Pengaturan | Profil, bahasa, mata uang, kategori, data demo, ekspor, Pusat Bantuan | 12 |

Yang sengaja **tidak** dibuat: sinkronisasi otomatis ke bank (saldo diisi user sendiri), pinjaman, dan layanan perencana keuangan manusia.

---

## Tech stack

| Bagian | Pilihan |
|---|---|
| Framework | Next.js (App Router) + React + TypeScript strict |
| Styling | Tailwind CSS v4, token di CSS variables |
| Komponen | shadcn/ui (Radix), lucide-react, IBM Plex Sans + IBM Plex Mono |
| Data | TanStack Query + repository (lokal di fase frontend, API di fase backend) |
| State UI | Zustand |
| Form | react-hook-form + zod |
| Grafik | Recharts |
| AI | Gemini API via `@google/genai`, hanya dipanggil dari server |
| Test | Vitest, Testing Library, Playwright |
| Backend (rencana) | Next.js Route Handlers + PostgreSQL + Drizzle ORM + Better Auth |

Alasan setiap pilihan dicatat di [`docs/adr/`](docs/adr/).

---

## Menjalankan proyek

Berlaku setelah Fase 2 selesai.

```bash
pnpm install
cp .env.example .env.local   # isi GEMINI_API_KEY bila sudah sampai Fase 15
pnpm dev                     # buka http://localhost:3000
```

Perintah lain:

```bash
pnpm build       # build produksi
pnpm typecheck   # cek tipe
pnpm lint        # lint
pnpm test        # unit test
pnpm test:e2e    # E2E + screenshot
```

Fase frontend tidak butuh database atau API key. Semua data memakai data demo yang tersimpan di browser; bisa direset dari Pengaturan.

---

## Environment

| Variabel | Dipakai di | Keterangan |
|---|---|---|
| `GEMINI_API_KEY` | server | Key Gemini API. Jangan pernah diberi prefix `NEXT_PUBLIC_`. |
| `GEMINI_MODEL_FLOWT_4_5` | server | ID model Gemini untuk tier Flowt 4.5; isi saat integrasi Fase 15. |
| `GEMINI_MODEL_FLOWT_5_0` | server | ID model Gemini untuk tier Flowt 5.0; isi saat integrasi Fase 15. |
| `GEMINI_MODEL_FLOWT_5_1` | server | ID model Gemini untuk tier Flowt 5.1; isi saat integrasi Fase 15. |
| `NEXT_PUBLIC_APP_URL` | klien | URL aplikasi, mis. `http://localhost:3000`. |

Plan, kuota, dan hak akses model wajib divalidasi di server pada Fase 14/15. Registry klien hanya mengatur pengalaman pemilih dan bukan sumber otorisasi.

---

## Struktur

Ringkasnya:

```
src/
  app/          route (App Router)
  features/     kode per fitur (home, accounts, transactions, budgets, ...)
  components/   komponen bersama (ui primitif, layout, charts)
  domain/       tipe, schema, perhitungan saldo & budget (tanpa React)
  data/         data demo + repository
  lib/          utilitas (uang, tanggal)
docs/           arsitektur, ADR, desain, progres
```

Peta lengkap dan aturan dependensi ada di [`docs/architecture.md`](docs/architecture.md).

---

## Desain

Sumber arah visual Flowt ada di [`docs/design/ux3/direction-v3.md`](docs/design/ux3/direction-v3.md); aturan token dan komposisi ada di [`docs/design/design-system.md`](docs/design/design-system.md). UX-1 dan UX-2 disimpan sebagai riwayat. Screenshot di `docs/design/reference/` menjadi catatan fitur dan alur.

Warna utama hijau bank di atas permukaan putih dan abu dingin. Prioritas layar 390px; tablet memakai gutter lebih lebar, desktop memakai sidebar dan konten dengan lebar terbatas.

---

## Bekerja dengan agent

Proyek ini dikerjakan bersama coding agent (Codex). Aturan untuk agent ada di [`AGENTS.md`](AGENTS.md). Skill agent terpasang di `.agents/skills/`, daftarnya di [`docs/skills.md`](docs/skills.md).

---

## Kredit

Skill agent pihak ketiga yang dipakai saat pengembangan, dengan lisensinya masing-masing:

- [unslop](https://github.com/heydamir/unslop) oleh Damir Sokolovsky (@heydamir), CC BY 4.0.
- [replica-skill](https://github.com/Jakeschincariol/replica-skill) oleh Jake Schincariol, MIT.
- [anti-yapping](https://github.com/humanoiseLABS/anti-yapping) oleh humanoiseLABS, MIT.
- [humanizer](https://github.com/blader/humanizer) oleh blader, MIT.
- [ponytail](https://github.com/DietrichGebert/ponytail) oleh Dietrich Gebert.
- [SheetJS Community Edition](https://docs.sheetjs.com/) 0.20.3, Apache-2.0, untuk parsing lokal Excel dan CSV.
- [last30days](https://github.com/mvanhorn/last30days-skill) oleh Matt Van Horn.
- [UI UX Pro Max](https://github.com/nextlevelbuilder/ui-ux-pro-max-skill) oleh Next Level Builder, MIT.
- [REA](https://github.com/morluto/rea) oleh morluto, MIT.
- Skill dari Vercel Labs, Anthropic, Google Gemini, dan obra/superpowers.

Daftar final beserta lisensi dan commit yang dipasang ada di `docs/skills.md`.

flowt.id tidak berafiliasi dengan aplikasi keuangan lain. Nama bank dan e-wallet adalah milik pemiliknya masing-masing.
