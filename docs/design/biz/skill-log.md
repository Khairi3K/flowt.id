# Log skill BIZ-1

| Tanggal | Langkah | Skill | Pemakaian / batas |
|---|---|---|---|
| 2026-12-14 | Skill gate | `skill-creator` | Struktur tiga skill kustom mengikuti frontmatter dan scope sempit. |
| 2026-12-14 | Skill gate | `find-skills` | Mencocokkan skill finance/bookkeeping berdasarkan fitur BIZ-1; tidak memasang paket negara asing. |
| 2026-12-14 | L0 | `id-tax-guardrails` | Sumber resmi DJP, JDIH Kemenkeu, dan IAI; semua angka diberi konteks efektif dan `Estimasi`. |
| 2026-12-14 | L0 | `last30days` | Tidak dipakai untuk klaim pajak; materi resmi primer lebih tepat dan plan host bukan kebutuhan. |
| 2026-12-14 | Implementasi | `ponytail`, `next-best-practices`, `vercel-react-best-practices` | Implementasi kecil, App Router, server/client boundaries. |
| 2026-12-14 | UI review | `flowt-biz-ux`, `frontend-design`, `ui-ux-pro-max`, `unslop`, `web-design-guidelines` | Referensi aktif Flowt dan `AGENTS.md` mengalahkan nilai/palet generik. |
| 2026-12-14 | E2E/screenshot | `webapp-testing` | Browser lokal, alur, screenshot, layout dan axe. |
| 2026-12-14 | Final | `verification-before-completion`, `replica-brand` | Jalankan setelah seluruh implementasi; sweep hanya cari residu teks/merek yang dicatat dalam docs, tidak menyentuh aset pihak ketiga. |

Skill pihak ketiga baru: 12 terpasang project-local. `harden` dan `onboard` bukan skill yang tersedia mandiri di repositori `pbakaus/impeccable`; CLI hanya mendeteksi paket monolitik `impeccable`, yang membawa puluhan reference, helper, dan executable. Paket monolitik tidak dipasang; prinsip state dan onboarding dipakai melalui skill Flowt kustom serta review lokal. `dashboard-design` memberi peringatan Snyk medium; hanya SKILL.md statis dipakai, tanpa menjalankan contoh/scripts. Lihat `docs/skills.md` untuk SHA dan hasil review.
