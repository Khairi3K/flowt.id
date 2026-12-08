# Progres flowt.id

## Fase 0 — selesai (2026-12-08)

- `AGENTS.md` dan `README.md` tersedia sebelum pekerjaan skill.

## Fase 1 — selesai (2026-12-08)

- Memasang 33 skill project-local untuk Codex di `.agents/skills/` dan mencatat sumber, SHA, lisensi, serta hasil review di `docs/skills.md`.
- Menambahkan `.gitignore`, lock sumber `skills-lock.json`, aturan `.agentignore`/`.claudeignore`, tabel skill yang diselaraskan, dan aturan Anti-yapping §16.
- Mendaftarkan MCP REA pada konfigurasi Codex pengguna. Setup memakai Node 24.22.1 sementara karena Node sistem 26.10.0 belum memenuhi versi minimum REA.
- Versi lingkungan: Node 26.10.0, npm 11.19.1, pnpm 10.12.4, Python 3.14.7, Codex CLI 0.166.0. Alias `python3` Windows tidak berfungsi; perintah Python dijalankan dengan `python`.

## Utang teknis

- Restart Codex agar skill project-local dan MCP REA dimuat ulang.
- Beberapa repo sumber Vercel/OpenReview tidak menyediakan file LICENSE pada checkout; lisensi MIT dinyatakan di metadata atau README dan dicatat di `docs/skills.md`.
- Belum ada aplikasi untuk menjalankan test atau screenshot; fase scaffold belum dimulai.
- `npx anti-yapping doctor --target .` memverifikasi file dan hash, tetapi tetap gagal pada pemeriksaan nama karena CLI 0.2.18 mewajibkan `hahahah-terse`; skill project memakai nama folder dan frontmatter `anti-yapping` sesuai prompt.
