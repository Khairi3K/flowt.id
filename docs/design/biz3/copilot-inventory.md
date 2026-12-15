# Inventaris Copilot BIZ-4

| Komponen | File | Layar/pemakaian | Status BIZ-3 |
|---|---|---|---|
| `BusinessCopilotChat` | `src/features/business/copilot/copilot-ui.tsx` | `/biz/[id]/ai`, chat, saran, tray, kartu jawaban | Token shell dan surface diterapkan; E2E BIZ-4 3/3; audit visual detail belum lengkap |
| `SourceTray`, `SourcesSheet`, `ConnectSheet` | file yang sama | baki sumber dan alur sambungkan 4 langkah | Token radius/permukaan diterapkan; alur BIZ-4 lulus |
| `AgentSteps`, `DiffCard`, `SourceChip`, `TableAnswer` | file yang sama | chat | Surface/status visual disatukan; persetujuan BIZ-4 lulus |
| `LinkCard`, `MappingCard`, `AttentionCard` | file yang sama | chat dan alur tautkan | Surface/status visual disatukan; alur mapping BIZ-4 lulus |
| `SheetPreview` | file yang sama | dialog pratinjau workbook dan sel sumber | Dialog/sheet memakai token scoped; preview BIZ-4 lulus |
| `LinkToSheetButton`, `LinkChip`, `CopilotHomeStatus`, `WorkbookSettings` | file yang sama | laporan/COA/penjualan/pembelian, Home, Pengaturan | Status/link memakai token scoped; visual embed tiap route belum diaudit |
| `WorkbookCenter`, `WorkbookCard` | file yang sama | `/biz/[id]/workbooks` | Frame/tile mengikuti token scoped; route capture dan Axe lulus |
| `WorkbookLinkDetail` | file yang sama | `/biz/[id]/workbooks/link/[linkId]` | Token scoped diwariskan; belum ada capture khusus |
| `WorkbookDetailPage`, `WorkbookDetailSheet` | file yang sama | `/biz/[id]/workbooks/[workbookId]`, sheet detail | Token scoped diwariskan; belum ada capture khusus |
| `CopilotStatesGallery` | file yang sama | `/dev/copilot-states` | Gallery memakai token scoped; tes state BIZ-4 lulus, audit visual belum lengkap |

Perilaku state dan persetujuan dilindungi oleh `fixtures.test.ts` dan `tests/e2e/biz4-copilot.spec.ts` (3/3 lulus). Catatan â€œbelum diauditâ€ berarti bukti visual untuk semua state dan subroute Copilot masih perlu ditambah; perilaku BIZ-4 tidak berubah.


## Bukti audit visual BIZ-3

- 21 capture state dan komponen saat ini diperbarui oleh E2E BIZ-4 setelah lapisan visual BIZ-3; ringkasannya ditinjau di `copilot-contact-sheet-390.png`. Tidak ditemukan overflow pada alur uji, dan Axe critical/serious 0 pada chat, workbook center, sheet preview, serta izin koneksi yang diuji.
- Lapisan scoped menghapus border kartu utama, memakai surface/radius Business, dan mempertahankan penanda warna semantik. Perilaku persetujuan, hanya-baca, timpa, preview, undo, serta mock tetap lulus 3/3.
- Belum dituntaskan: pemeriksaan computed radius/border tiap komponen, capture bahasa `en` untuk tiap state, serta matriks semua state Copilot di 1280px. Jadi status per komponen di atas tetap menyatakan audit penuh terbuka.
