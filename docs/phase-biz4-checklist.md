Berikutnya: tinjau bukti visual Copilot dan putuskan arah koneksi sebelum pekerjaan backend.

# Checklist BIZ-4

## Konsep dan fondasi

- [x] Konsep dan asumsi dicatat di `docs/design/copilot/`.
- [x] Fixture deterministik dan state lokal terisolasi dari repository finansial.
- [x] i18n `id`, `en`, dan `xx` melalui pseudo-localizer; nama fitur satu kunci.

## Pengalaman Copilot

- [x] Baki Sumber, onboarding, saran, AgentSteps, DiffCard, LinkCard, MappingCard, TableAnswer, SourceChip, dan kartu perhatian.
- [x] Persetujuan tulis, perlindungan penimpaan sel, pembatalan, urungkan, dan konflik.
- [x] Sheet Sambungkan dan Tautkan; LinkChip/status.
- [x] Pusat, detail lembar kerja, detail tautan, dan SheetPreview aksesibel.
- [x] Tautan tersedia dari laporan, Bagan Akun, Penjualan/Pembelian; status ringkas di Home Bisnis.
- [x] `/dev/copilot-states` hanya tersedia selama development.

## Bukti dan verifikasi

- [x] Temuan C1?C10, CP1?CP9, rubrik, uji lima detik, montage, audit grayscale/blur, dan GIF gerak tersedia di `docs/design/copilot/`.
- [x] Tes persetujuan, isolasi state, jaringan eksternal, aksesibilitas, i18n, serta alur id/en lulus.
- [x] Typecheck, lint, unit, E2E BIZ-4, build, design tokens, dan brand sweep.
- [x] `docs/progress.md` dan `docs/release-checklist.md` diperbarui; commit akhir dibuat.
