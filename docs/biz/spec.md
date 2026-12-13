# Spesifikasi Flowt Bisnis — BIZ-1

## Tujuan dan batas

Flowt Bisnis menambahkan workspace usaha yang terpisah dari Pribadi, dengan satu dataset yang tampil melalui Mode Sederhana (default) atau Mode Akuntansi. Ruang lingkup ini frontend: domain murni, data demo, repository local, hooks, UI, dan AI tiruan. Tidak ada database/API bisnis atau pemanggilan Gemini.

## Prinsip

Jurnal bisnis terbentuk seimbang dari peristiwa; posting tidak dapat diubah dan dikoreksi dengan jurnal pembalik. Status faktur, saldo, utang/piutang, dan laporan dihitung dari transaksi. Antar-workspace memakai `owner_flow` (modal/prive), bukan transfer. Jawaban AI tidak mencampur workspace tanpa permintaan gabungan eksplisit, hanya membuat draf, dan menampilkan tautan sumber.

## Konsep dan keputusan

- Workspace memiliki `id`, `type`, `name`, `createdAt`; Pribadi tunggal dan Bisnis jamak.
- Profil Bisnis menyimpan bentuk/bidang usaha, status PKP (`true | false | unknown`), periode tahun buku, mode, format faktur dan syarat bayar.
- Uang memakai integer IDR. Pajak bersumber dari config bertanggal dan label `Estimasi`; jika cakupan tarif tidak diketahui, nilainya `TODO-verify`.
- Pelaporan internal memakai basis akrual. Persediaan hanya kuantitas sederhana. Mode sederhana mengungkapkan angka belum tertagih secara jelas.
- Rute bisnis memakai `/biz/[bizId]/...`; URL menjadi otoritas deep link, store hanya tujuan awal/pemulihan.
- Local repository memakai key tersendiri `flowt:biz:v1`. API bisnis dan otorisasi server menjadi utang.

Lihat `ia.md`, `glossary.md`, `tax-assumptions.md`, dan ADR 0007 untuk aturan rinci.
