# Skill agent flowt.id

Catatan penggunaan UX-3 dan UX-4 terdapat di [`design/ux3/skill-log.md`](design/ux3/skill-log.md) serta temuan UX-4 di [`design/ux4/findings.md`](design/ux4/findings.md). UX-4 memakai `ponytail`, `next-best-practices`, `vercel-react-best-practices`, `vercel-composition-patterns`, `frontend-design`, `unslop`, `humanizer`, `web-design-guidelines`, `webapp-testing`, `replica-diff` untuk menjaga batas trade dress, `systematic-debugging`, dan `verification-before-completion`. BIZ-1 menambah 12 skill pihak ketiga dan 3 skill kustom Flowt.

Skill di bawah disalin ke `.agents/skills/` untuk Codex. Commit adalah SHA sumber yang ditinjau. Lisensi disimpan di folder skill bila disediakan repositori; dua repositori Vercel tidak mengirim file LICENSE pada checkout ini dan README menyatakan MIT.

| Nama skill | Repo sumber | Commit SHA | Lisensi | Lokasi | Dipakai untuk | Review keamanan |
|---|---|---|---|---|---|---|
| anti-yapping | humanoiseLABS/anti-yapping (paket npm 0.2.18; repo berganti nama) | `98b9db0abd4257e262f130256f4c784c2b610e87` | MIT | `.agents/skills/anti-yapping/` | Respons ringkas; SKILL diringkas agar tidak menimpa kebijakan repo | Aman; versi repo yang kini bernama token-maxxing tidak dipasang karena menambahkan telemetri dan artefak di luar kebutuhan. `doctor` memeriksa nama hardcoded `hahahah-terse`, sehingga menolak folder wajib `anti-yapping`. |
| replica-architect | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-architect/` | Arsitektur clean-room | Aman |
| replica-backend | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-backend/` | Backend aplikasi | Aman |
| replica-brand | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-brand/` | Branding dan pemeriksaan kemiripan merek | Aman |
| replica-build | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-build/` | Implementasi layar clean-room | Aman |
| replica-deploy | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-deploy/` | Persiapan deployment | Aman |
| replica-design | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-design/` | Design system orisinal | Aman |
| replica-diff | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-diff/` | Parity dan screenshot diff | Aman; hanya Python standard library. |
| replica-entrepreneur | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-entrepreneur/` | Riset kebutuhan pengguna | Aman; CLI memberi peringatan Snyk medium, tanpa temuan secret exfiltration atau instruksi bypass. |
| replica-launch | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-launch/` | Materi peluncuran | Aman |
| replica-recon | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-recon/` | Pemetaan fitur dan alur | Aman; CLI memberi peringatan Snyk medium, tanpa temuan yang cocok dengan kriteria penolakan prompt. |
| replica-test | Jakeschincariol/replica-skill | `77c9436fb3d18c3d58169efb8caf4fe906b0dc51` | MIT | `.agents/skills/replica-test/` | QA aplikasi | Aman |
| unslop | heydamir/unslop | `8091f22aaf303843caf45528541f746b4767e3de` | CC BY 4.0 | `.agents/skills/unslop/` | Poles UI dan hindari pola visual generik | Aman; helper render lokal. |
| humanizer | blader/humanizer | `a32f24407364c74c812b43c15926d638bee1e072` | MIT | `.agents/skills/humanizer/` | Copy dan dokumentasi | Aman; CLI memberi peringatan Snyk medium, tanpa temuan yang cocok dengan kriteria penolakan prompt. |
| last30days | mvanhorn/last30days-skill | `7b4eb89f74979945734c6c8601ef25f78e5ce476` | MIT | `.agents/skills/last30days/` | Riset tren dan ulasan terbaru | Aman dengan batasan: tidak membaca cookie browser tanpa persetujuan, tidak memasukkan key, dan tidak mengaktifkan akses kredensial. CLI menampilkan alert Socket/Snyk; audit skill dan diagnose tidak menemukan instruksi mengirim `.env` atau mematikan verifikasi. |
| ponytail | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail/` | Implementasi ringkas dengan verifikasi tetap utuh | Aman; hanya folder `skills/` disalin, tanpa hooks/config. |
| ponytail-audit | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail-audit/` | Audit kode | Aman |
| ponytail-debt | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail-debt/` | Daftar shortcut teknis | Aman |
| ponytail-gain | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail-gain/` | Ringkasan benchmark | Aman |
| ponytail-help | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail-help/` | Referensi Ponytail | Aman |
| ponytail-review | DietrichGebert/ponytail | `ebd8654c2c627f721eb8f9c0d1bd4090a29f9e10` | MIT | `.agents/skills/ponytail-review/` | Code review | Aman |
| ui-ux-pro-max | nextlevelbuilder/ui-ux-pro-max-skill | `e052565b23a83402a4653a86af27c4f9632dd8b1` | MIT | `.agents/skills/ui-ux-pro-max/` | Panduan UI/UX dan pencarian referensi desain | Aman; hanya orchestrator skill yang dipertahankan, bukan enam subskill opsional. |
| reverse-engineer-anything | morluto/rea | `333a74def601bcac8dce31bac50ea0da069967b6` | MIT | `.agents/skills/reverse-engineer-anything/` | REA hanya untuk artefak Flowt sendiri sesuai §9 | Aman; MCP lokal terdaftar untuk Codex. Tidak digunakan pada aplikasi pihak ketiga. |
| find-skills | vercel-labs/skills | `fc1cc73bceaeba2ffa1d1d8f8a0096663f504c6b` | MIT | `.agents/skills/find-skills/` | Menemukan skill saat dibutuhkan | Aman; CLI memberi peringatan Snyk medium, tanpa temuan yang cocok dengan kriteria penolakan prompt. |
| vercel-react-best-practices | vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT | `.agents/skills/vercel-react-best-practices/` | Performa React/Next.js | Aman |
| web-design-guidelines | vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT | `.agents/skills/web-design-guidelines/` | Review UI dan aksesibilitas | Aman |
| vercel-composition-patterns | vercel-labs/agent-skills | `5a37a6329fbad3666c3207392a6a7c0110e92efb` | MIT | `.agents/skills/vercel-composition-patterns/` | Komposisi komponen React | Aman |
| reconciliation | anthropics/knowledge-work-plugins | `ac1fedc80c3113d3e2dee55b7c5a17ff887d0c25` | Apache-2.0 | `.agents/skills/reconciliation/` | Rekonsiliasi mutasi dan item belum cocok | Aman; alur generik saja, istilah enterprise disisihkan. |
| financial-statements | anthropics/knowledge-work-plugins | `ac1fedc80c3113d3e2dee55b7c5a17ff887d0c25` | Apache-2.0 | `.agents/skills/financial-statements/` | Struktur laporan dan varians | Aman; rujukan GAAP AS diabaikan. |
| month-end-close | openaccountant/skills | `f5abe381f24b5b7d59f1d0b4a825b14494ff2034` | MIT | `.agents/skills/month-end-close/` | Checklist tutup bulan | Aman; workflow saja, contoh USD/cash basis tidak dipakai. |
| invoice-aging | openaccountant/skills | `f5abe381f24b5b7d59f1d0b4a825b14494ff2034` | MIT | `.agents/skills/invoice-aging/` | Aging piutang dan utang | Aman; memakai angka domain Flowt. |
| profit-loss | openaccountant/skills | `f5abe381f24b5b7d59f1d0b4a825b14494ff2034` | MIT | `.agents/skills/profit-loss/` | Ringkasan laba rugi | Aman; akrual IDR Flowt menang atas contoh sumber. |
| cash-flow-forecast | openaccountant/skills | `f5abe381f24b5b7d59f1d0b4a825b14494ff2034` | MIT | `.agents/skills/cash-flow-forecast/` | Ringkasan kas dan skenario | Aman; tanpa estimasi buatan AI. |
| read-bank-csv | folioflux/bookkeeping-skills | `e64404a9b33171995cf2e3c9a6efed0a49fbad9d` | MIT | `.agents/skills/read-bank-csv/` | Rencana import CSV lokal | Aman; parsing deterministik, tanpa koneksi bank. |
| cite-source-rows | folioflux/bookkeeping-skills | `e64404a9b33171995cf2e3c9a6efed0a49fbad9d` | MIT | `.agents/skills/cite-source-rows/` | Jejak sumber angka AI | Aman; AI hanya menjelaskan hasil hitung domain. |
| invoice-generation | skills-agents-co/skills-and-agents-library | `d0c34c09789480c1561e7960e2448ca40f8ba4a2` | MIT | `.agents/skills/invoice-generation/` | Prinsip faktur draf yang tidak mengarang angka | Aman; tidak mengirim atau memposting faktur. Repositori lama `uristocrat/skills` berpindah organisasi. |
| bookkeeping-setup | Receiptor-AI/bookkeeping-skills | `4499ddeb2dee6c77880aeb24387a92df32d55f90` | MIT | `.agents/skills/bookkeeping-setup/` | Wizard profil dan batas persetujuan | Aman; aturan IRS/AS diabaikan. |
| ai-anomaly-detection | GAJETOso/financeskills | `65409fb186ef530ae84e27411f5be67d47d66100` | MIT | `.agents/skills/ai-anomaly-detection/` | Kotak tinjau duplikat/anomali | Aman; skrip dibaca, tidak dijalankan; z-score float tidak dipakai menghitung uang. Audit CLI Safe/Socket 0/Snyk Low. |
| dashboard-design | ArnavPuri/designskills | `a2196abf00ec9a2ef149b745fb74025ddd64fc6e` | MIT | `.agents/skills/dashboard-design/` | Hierarki dashboard dan tabel | Prinsip struktur saja; palet, kelas Tailwind, dan design-context diabaikan. Audit Snyk Medium; hanya SKILL.md statis dipakai. |

## Skill kustom Flowt

| Nama | Pemilik | Lokasi | Trigger |
|---|---|---|---|
| flowt-biz-domain | Flowt | `.agents/skills/flowt-biz-domain/` | Domain bisnis, jurnal, laporan, seed, repository |
| id-tax-guardrails | Flowt | `.agents/skills/id-tax-guardrails/` | Pajak dan standar Indonesia; verifikasi sumber resmi |
| flowt-biz-ux | Flowt | `.agents/skills/flowt-biz-ux/` | UI Flowt Bisnis, mode, workspace, tabel, AI draf |
| next-best-practices | vercel-labs/openreview | `672deb21e70e471e0536d5ad7a67c14b8359e97e` | MIT | `.agents/skills/next-best-practices/` | Konvensi Next.js App Router | Aman; README sumber menyatakan MIT. |
| frontend-design | anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | `.agents/skills/frontend-design/` | Arah visual orisinal | Aman; file lisensi disertakan. |
| webapp-testing | anthropics/skills | `c82f95bc9d46711013adb11f692bcd915f559ce0` | Apache-2.0 | `.agents/skills/webapp-testing/` | Browser testing dan screenshot | Aman; script helper tidak dijalankan pada fase ini. |
| gemini-api-dev | google-gemini/gemini-skills | `4f9ba8fd7796074d3818b8f4bd16891687e89c09` | Apache-2.0 | `.agents/skills/gemini-api-dev/` | Integrasi Gemini fase 15 | Aman; skill menyebut key hanya melalui konfigurasi provider, tidak ada key yang diisi. |
| systematic-debugging | obra/superpowers | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT | `.agents/skills/systematic-debugging/` | Debugging terstruktur | Aman; CLI memperingatkan risiko injeksi pada helper pencarian jika pola tidak tepercaya diteruskan ke shell; jangan jalankan pola mentah. |
| verification-before-completion | obra/superpowers | `22f0b463e7a5e579904dd6211a520321035526f7` | MIT | `.agents/skills/verification-before-completion/` | Verifikasi sebelum klaim selesai | Aman |

## Ditolak

`harden` dan `onboard` tidak tersedia sebagai skill mandiri: `npx skills add pbakaus/impeccable --list` mendeteksi satu skill `impeccable`. Percobaan seleksi `--skill harden onboard` berakhir `SKILLS_NO_MATCHING_SKILLS`; paket monolitik memuat puluhan reference, helper, dan executable serta mengarahkan penggunaan CLI yang menulis konteks, sehingga tidak dipasang. Pola hardening state dan wizard ditangani dengan skill kustom Flowt serta review lokal. Tier 2 `client-profitability` dan `break-even-calc` dipasang lalu dilepas untuk memprioritaskan dua pola tersebut jika kelak tersedia mandiri. Saat ini ada 12 skill pihak ketiga baru (di bawah batas 14) dan 3 skill kustom; skenario AI tetap dibatasi ke hitungan sumber Flowt.

Versi terbaru repo anti-yapping (sekarang token-maxxing) tidak dipasang karena installer menghasilkan telemetri dan file tambahan yang tidak diperlukan; paket kompatibilitas npm 0.2.18 dipakai lalu aturan ringkas ditulis ulang agar mengikuti hierarki repo. `next-best-practices` tidak ada di repo `vercel-labs/agent-skills`; dipasang dari `vercel-labs/openreview`, sumber Vercel Labs dengan README berlisensi MIT.

## Perubahan di luar repo

- REA MCP didaftarkan di konfigurasi Codex pengguna. Setup membuat backup konfigurasi di samping file aslinya dan membuat salinan skill di `C:\Users\KvnZy\.agents\skills\reverse-engineer-anything`.
- NPM menyimpan cache CLI installer di `%LOCALAPPDATA%\npm-cache`; tidak ada API key atau nilai `.env` yang diberikan.
- README menyatakan MIT untuk skill Vercel/OpenReview yang checkout-nya tidak menyertakan file LICENSE. Lisensi metadata skill dan README sumber disimpan sebagai rujukan; file LICENSE upstream tidak tersedia untuk disalin.
