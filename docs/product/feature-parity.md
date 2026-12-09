# Matriks fitur flowt.id

| Area                                    | Route                                      | Fase | Status        |
| --------------------------------------- | ------------------------------------------ | ---: | ------------- |
| Onboarding dan login tiruan             | `/welcome`, `/login`                       |    4 | Selesai |
| Home dan ringkasan saldo                | `/home`                                    |    5 | Selesai |
| Transaksi manual dan akun               | `/add`, `/accounts`, `/accounts/new`       |    6 | Selesai |
| Daftar dan detail transaksi             | `/transactions`, `/transactions/[id]`      |    7 | Selesai       |
| Pengeluaran                             | `/expenses`                                |    8 | Selesai       |
| Budget bulanan, alokasi, sisa per hari, saran, dan detail | `/budget`, `/budget/[budgetId]` |    9 | Selesai |
| Laporan, tagihan, target                | `/reports`, `/bills`, `/bills/[billId]`, `/targets` | 10 | Selesai |
| Flowt AI dan upload                     | `/assistant`, `/add?tab=ai`, `/add?tab=upload`, `/add/review` | 11 | Selesai |
| Ringkasan, premium, pengaturan, bantuan | `/recap`, `/premium`, `/settings`, `/help` |   12 | Stub tersedia |

Fase 10 selesai: ringkasan arus kas, filter periode/akun, tren, posisi keuangan, CRUD tagihan dengan status turunan serta riwayat bayar, dan target dengan catatan setoran alokasi. Layar Tagihan dan Target mengikuti pola produk karena referensi screenshot khususnya tidak tersedia.
