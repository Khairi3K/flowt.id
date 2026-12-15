# Peta templat UX-5

Templat ditempel pada `<main>` untuk setiap route melalui `RouteTemplateAnnotator`. Peta mengikuti seluruh `page.tsx` di `src/app`; route catch-all Bisnis memakai pola `/biz/[bizId]/[...slug]` dan dipetakan lagi berdasarkan URL aktual.

| Route / pola | Templat | Jenis layar |
|---|---|---|
| `/`, `/onboarding`, `/welcome`, `/login`, `/masuk`, `/daftar`, `/lupa-password`, `/biz/new`, `/add/review`, `/dev/directions`, `/dev/components`, `/not-found` | T7 | Penuh tujuan, autentikasi, dan pratinjau komponen |
| `/home`, `/biz/[bizId]`, `/dev/home-preview`, `/dev/home-directions` | T1 | Beranda dan eksplorasi arah Home |
| `/transactions`, `/accounts`, `/expenses`, `/biz/[bizId]/sales`, `/purchases`, `/contacts`, `/items`, `/cash`, `/accounting/journal`, `/accounting/coa`, `/accounting/periods`, `/dev/transactions-preview` | T2 | Daftar akar |
| `/budget`, `/budget/[budgetId]`, `/reports`, `/bills`, `/bills/[billId]`, `/targets`, `/transactions/[id]`, `/accounts/[id]`, `/biz/[bizId]/reports`, `/sales/[invoiceId]`, `/purchases/[billId]`, `/contacts/[contactId]`, `/tax`, `/dev/expenses-preview` | T3 | Rincian dan laporan |
| `/add`, `/accounts/new`, `/biz/[bizId]/sales/new`, `/sales/quick`, `/purchases/new`, `/expenses/new`, `/owner-flow`, `/move`, `/accounting/journal/new` | T4 | Composer |
| `/assistant`, `/biz/[bizId]/ai`, `/biz/[bizId]/ai/review` | T5 | Flowt AI |
| `/settings/**`, `/premium`, `/help`, `/recap`, `/shared/**`, `/biz/[bizId]/settings`, `/team`, `/more` | T6 | Pengaturan dan tujuan pendukung |

Pola yang ditulis di bawah `/biz/[bizId]/...` berada pada halaman dinamis `[...slug]`, termasuk form dan detail faktur/tagihan. `RouteTemplateAnnotator` memetakan URL nyata ke T2–T6. Route API bukan halaman dan tidak memakai templat. Cakupan screenshot ada di `route-coverage.json`.
