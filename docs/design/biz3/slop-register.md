# Register slop BIZ-3

| Risiko | Tingkat | Penanganan |
|---|---|---|
| Kartu berborder berulang | Sedang | Home baru memakai permukaan tanpa garis; layar bisnis lama masih memiliki komponen Card bersama yang belum diganti seluruhnya. |
| Robot terlihat ditempel | Rendah | Home menggunakan satu bust orisinal dari `public/brand/robot/`; tinggi gambar dibatasi dan ada overlap 12px. |
| Istilah teknis / bahasa campur | Sedang | Copy Home ada di kamus id/en; audit kebocoran pada seluruh route dan Copilot belum selesai. |
| Angka uang monospace | Rendah | Tidak ada font monospace baru; nominal tetap tabular sesuai sistem produk. |
| Hiasan bermakna rendah | Rendah | Motif frame statis, kontras rendah, scoped ke Business. |
| Komponen Copilot berulang / border | Sedang | Styling diwariskan dari token Business; inventaris menunggu hasil E2E BIZ-4. |

Temuan tingkat tinggi yang terbukti pada Home: nol setelah perbaikan ARIA dan kontras pada Axe. Register lintas seluruh route masih menunggu audit lengkap.
