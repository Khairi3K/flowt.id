# Progres flowt.id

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
- Commit fase tertunda karena identitas Git (`user.name`/`user.email`) belum dikonfigurasi pada repo maupun global.

## Fase 3 - selesai (2026-12-08)

- Menambah token warna semantik dan 12 kategori, skala teks, kontrol/ikon, radius, bayangan, dan gerak; utility Tailwind v4 memetakan semua token.
- Membuat 18 primitif UI Radix dan 16 pola lintas fitur, papan angka nominal opsional, dua ilustrasi vektor orisinal, serta gallery-only route `/dev/components` yang 404 di produksi.
- Menambahkan 36 section galeri (seluruh komponen dan dua komposisi seeded), 36 screenshot pada 390x844 dan 36 screenshot pada 1280x800.
- Kontras: 30 pasangan WCAG 2.2 AA lulus (0 gagal); Axe serious/critical: 0; brand sweep `src/` dan `public/`: bersih.
- Verifikasi: `pnpm typecheck`, `pnpm lint`, `pnpm test` (26/26), `pnpm build`, `pnpm test:e2e` dan `pnpm test:e2e:production`.
- Perbandingan spesimen visual menghasilkan skor layout 19.9 (akun) dan 27.1 (transaksi); spesimen belum merupakan halaman produk lengkap. Detail gambar dan perbedaan ada di `docs/design/screens/phase-03/diff/`.
- Paket baru: Radix UI, Sonner, dan axe-core/playwright; rincian versi dicatat di ADR stack.

## Utang teknis

- Restart Codex agar skill project-local dan MCP REA dimuat ulang.
- Beberapa repo sumber Vercel/OpenReview tidak menyediakan file LICENSE pada checkout; lisensi MIT dinyatakan di metadata atau README dan dicatat di `docs/skills.md`.
- Screenshot masih berupa shell/stub dan perlu dibandingkan ulang saat halaman tiap fitur dibangun.
- `npx anti-yapping doctor --target .` memverifikasi file dan hash, tetapi tetap gagal pada pemeriksaan nama karena CLI 0.2.18 mewajibkan `hahahah-terse`; skill project memakai nama folder dan frontmatter `anti-yapping` sesuai prompt.
