# Asumsi pajak dan standar — BIZ-1

Tanggal cek: 2026-12-14. Materi ini membantu konfigurasi pratinjau UI dan bukan opini hukum/pajak. Efektivitas dan cakupan harus dicek lagi untuk setiap rilis. Semua hasil di produk diberi label **Estimasi**.

| Topik | Temuan resmi yang dapat dipakai sebagai konteks | Implementasi BIZ-1 |
|---|---|---|
| SAK EP | IAI menyatakan SAK EP menggantikan SAK ETAP dan berlaku efektif 1 Januari 2025. | Hanya metadata metode pencatatan; jangan mengklaim laporan mengikuti SAK EP tanpa evaluasi implementasi dan entitas. |
| SAK EMKM | IAI membatasi standar pada entitas yang memenuhi definisi EMKM/tanpa akuntabilitas publik signifikan; berlaku efektif 1 Januari 2018. | Tampilkan sebagai referensi profil yang harus dipilih/ditinjau, bukan klasifikasi otomatis. |
| PPN | DJP menguraikan PMK 11/2025 dengan tarif 12% dan DPP Nilai Lain 11/12 untuk transaksi/cakupan tertentu. | Tarif, skema DPP dan kategori objek menjadi konfigurasi terpisah. Jangan gunakan formula universal. Untuk item tanpa aturan tervalidasi: `TODO-verify`. |
| Pengusaha kecil/PKP | Halaman DJP menyebut batas pengusaha kecil Rp4,8 miliar per tahun buku. Memilih status PKP dan kewajiban registrasi bergantung kondisi yang perlu diverifikasi. | Batas hanya referensi berlabel Estimasi, tidak otomatis menandai PKP atau mengirim kewajiban. |
| PPh Final usaha beromzet tertentu | Siaran DJP tentang PP 20/2026 menyebut tarif 0,5% dan batas omzet Rp4,8 miliar dengan kelayakan subjek yang dibatasi (antara lain orang pribadi, PT perorangan, dan koperasi) dan syarat lain. CV bukan diasumsikan berhak. | Config berisi versi sumber, tipe subjek dan masa berlaku. Hanya estimasi setelah profil/kelayakan dikonfirmasi; jika jenis entitas/aturan tidak jelas, tidak dihitung. |
| Coretax | DJP menyebut implementasi mulai 1 Januari 2025; layanan dan ketentuannya tetap dapat berubah. | Informasi saja. Tidak ada konektor, login, filing atau klaim integrasi. |
| Retensi dokumen | UU KUP dan materi resmi Kemenkeu memuat kewajiban simpan dokumen pembukuan selama 10 tahun. | BIZ-1 hanya membuat lampiran lokal/demo; bukan sistem arsip atau jaminan retensi. |
| Bahasa dan mata uang | UU KUP memuat aturan rupiah dan bahasa Indonesia, dengan izin tertentu. | Dataset BIZ-1 IDR saja. UI dapat berbahasa Inggris; jangan menyamakan bahasa antarmuka dengan bahasa laporan wajib pajak. |
| PER-12/PJ/2026 | Tidak ditemukan verifikasi resmi yang diperlukan untuk asumsi ini. | `TODO-verify`; tidak disebut di UI atau dimasukkan sebagai sumber tarif. |

## Referensi primer

- IAI, [SAK EP disahkan](https://web.iaiglobal.or.id/SAK-IAI/Produk%20SAK%20Entitas%20Privat%20Disahkan) dan [standar efektif per 1 Januari 2025](https://web.iaiglobal.or.id/Berita-IAI/detail/standar_akuntansi_keuangan_indonesia_efektif_per_1_januari_2025), diakses 2026-12-14.
- IAI, [Tentang SAK EMKM](https://web.iaiglobal.or.id/SAK-IAI/Tentang%20SAK%20EMKM), diakses 2026-12-14.
- DJP, [DPP Nilai Lain dan PPN](https://www.pajak.go.id/id/siaran-pers/pemerintah-terbitkan-aturan-dpp-nilai-lain-dan-besaran-tertentu-ppn), diakses 2026-12-14.
- DJP, [Pengusaha Kena Pajak](https://www.pajak.go.id/index.php/id/pengusaha-kena-pajak), diakses 2026-12-14.
- DJP, [PP 20/2026 dan PPh Final UMKM](https://www.pajak.go.id/id/artikel/era-baru-pph-final-umkm-bentuk-nyata-insentif-tepat-sasaran), diakses 2026-12-14.
- DJP, [implementasi Coretax](https://www.pajak.go.id/index.php/id/coretaxdjp), diakses 2026-12-14.
- JDIH Kemenkeu, [UU 6/1983 sebagaimana tersedia di JDIH](https://jdih.kemenkeu.go.id/api/download/fulltext/1983/6TAHUN~1983UU.HTM), pasal pembukuan/penyimpanan, diakses 2026-12-14. Rujuk naskah perubahan terakhir sebelum menampilkan kewajiban spesifik.

UI disclaimer bilingual:

- ID: “Estimasi untuk membantu pencatatan. Periksa kewajiban dan nilai final dengan konsultan pajak.”
- EN: “Estimate for record keeping only. Confirm your final obligations and amounts with a qualified tax professional.”
