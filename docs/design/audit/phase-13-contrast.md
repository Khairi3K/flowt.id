# Audit kontras Fase 13

Rasio dihitung dari fallback hex token dengan rumus WCAG relative luminance. Ambang teks normal AA adalah 4.5:1; seluruh pasangan di bawah melewatinya.

| Teks | Latar | Rasio |
|---|---|---:|
| Ink `#172820` | Canvas `#F2F6F5` | 14.17:1 |
| Ink `#172820` | Surface `#FFFFFF` | 15.43:1 |
| Muted `#52616A` | Canvas `#F2F6F5` | 5.88:1 |
| Muted `#52616A` | Surface muted `#EDF3F0` | 5.70:1 |
| Putih `#FFFFFF` | Primary hijau `#08734E` | 5.88:1 |
| Putih `#FFFFFF` | Hijau dalam `#064E39` | 9.74:1 |
| Putih `#FFFFFF` | Primary kuat `#07563D` | 8.72:1 |
| Primary `#08734E` | Canvas `#F2F6F5` | 5.40:1 |
| Teks aksen `#153A2A` | Accent `#C5F0D7` | 10.07:1 |
| Warning `#73480D` | Kategori belanja `#F9EDD9` | 6.82:1 |
| Teks kategori makanan `#79371C` | `#FDE6DA` | 7.37:1 |
| Income `#1C5130` | Canvas `#F2F6F5` | 8.50:1 |
| Expense/danger `#953922` | Canvas `#F2F6F5` | 6.68:1 |
| Status `#3E4C41` | Status background `#E2EAE2` | 7.39:1 |
| Putih `#FFFFFF` | Biru prototype `#174F9A` | 8.01:1 |
| Teks biru `#17365E` | Accent biru `#D4E4FF` | 9.47:1 |
| Muted biru `#526174` | Canvas biru `#F3F6FB` | 5.84:1 |

Pasangan biru hanya berlaku untuk tema prototype `/dev/directions`; produk tetap memakai tema hijau Arus Zamrud. Rincian foreground kategori lain berada di atas 6.21:1; tidak ada token teks kuning atau biru di tema produk aktif.
