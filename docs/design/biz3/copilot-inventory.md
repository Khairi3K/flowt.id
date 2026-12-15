# Inventaris Copilot BIZ-4

| Komponen | File | Layar/pemakaian | Status BIZ-3 |
|---|---|---|---|
| `BusinessCopilotChat` | `src/features/business/copilot/copilot-ui.tsx` | `/biz/[id]/ai`, chat, saran, tray, kartu jawaban | Menunggu perapian |
| `SourceTray`, `SourcesSheet`, `ConnectSheet` | file yang sama | baki sumber dan alur sambungkan 4 langkah | Menunggu perapian |
| `AgentSteps`, `DiffCard`, `SourceChip`, `TableAnswer` | file yang sama | chat | Menunggu perapian |
| `LinkCard`, `MappingCard`, `AttentionCard` | file yang sama | chat dan alur tautkan | Menunggu perapian |
| `SheetPreview` | file yang sama | dialog pratinjau workbook dan sel sumber | Menunggu perapian |
| `LinkToSheetButton`, `LinkChip`, `CopilotHomeStatus`, `WorkbookSettings` | file yang sama | laporan/COA/penjualan/pembelian, Home, Pengaturan | Menunggu perapian |
| `WorkbookCenter`, `WorkbookCard` | file yang sama | `/biz/[id]/workbooks` | Menunggu perapian |
| `WorkbookLinkDetail` | file yang sama | `/biz/[id]/workbooks/link/[linkId]` | Menunggu perapian |
| `WorkbookDetailPage`, `WorkbookDetailSheet` | file yang sama | `/biz/[id]/workbooks/[workbookId]`, sheet detail | Menunggu perapian |
| `CopilotStatesGallery` | file yang sama | `/dev/copilot-states` | Menunggu perapian |

Perilaku state dan persetujuan dilindungi oleh `fixtures.test.ts` dan `tests/e2e/biz4-copilot.spec.ts`.
