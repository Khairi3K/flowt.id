Berikutnya: bangun model fixture Copilot lokal dan komponen alur utama di Flowt AI Business.

# Checklist BIZ-4

## Konsep dan fondasi

- [x] Konsep, batas lingkup, dan asumsi dicatat di `docs/design/copilot/concept.md` dan `decisions.md`.
- [ ] Fixture deterministik dan state lokal terisolasi dari repository finansial.
- [ ] i18n `id`, `en`, dan `xx`; nama fitur berada pada satu kunci.

## Pengalaman Copilot

- [ ] Baki Sumber, onboarding, saran, AgentSteps, DiffCard, LinkCard, MappingCard, TableAnswer, SourceChip, dan kartu perhatian.
- [ ] Persetujuan tulis, perlindungan penimpaan sel, pembatalan, urungkan, dan konflik.
- [ ] Sheet Sambungkan dan Tautkan; LinkChip/status.
- [ ] Pusat, detail lembar kerja, detail tautan, dan SheetPreview yang dapat diakses.
- [ ] Tautan dari laporan, Bagan Akun, Penjualan/Pembelian; status ringkas di Home Bisnis.
- [ ] `/dev/copilot-states` hanya tersedia selama development.

## Bukti dan verifikasi

- [ ] Setiap komponen dan state ditangkap; montage, gerak, audit prinsip, dan rubrik tersedia.
- [ ] Tes persetujuan, isolasi data, jaringan, aksesibilitas, i18n, dan alur id/en lulus.
- [ ] `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm test:e2e`, `pnpm build`, `pnpm design:check`, dan brand sweep lulus.
- [ ] `docs/progress.md` dan `docs/release-checklist.md` diperbarui; commit akhir rapi.
