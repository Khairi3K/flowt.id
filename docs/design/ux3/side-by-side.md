# Sandingan Home — Flowt UX-3 dan referensi owner

Sandingan 390 × 844: [`after/side-by-side.png`](after/side-by-side.png). Referensi di kiri adalah gambar owner yang diskalakan 3× ke CSS pixel; Flowt di kanan berasal dari capture Playwright pada viewport yang sama.

## Hasil jujur

- **Lapisan:** keduanya menggunakan hero merek yang menjadi bidang belakang dan permukaan saldo terang yang menimpa tepinya. Flowt punya banner tagihan berstatus dan pintasan yang bisa dipakai; referensi mengalokasikan lebih banyak area ke menu promosi dan grid 4 × 2.
- **Kedalaman:** kartu saldo Flowt memiliki pemisahan elevasi dan pita hijau berpola. Efeknya lebih hemat daripada kartu referensi; panel dan ilustrasi Flowt tetap terbaca sebagai sistem sendiri.
- **Ikon:** Flowt memakai 15 ilustrasi vektor hijau/mint/amber dengan metafora Catat, Transfer, Budget, Tagihan, dan lainnya. Siluet serta warna berbeda dari ikon referensi. Lembar aset: [`after/assets-sheet.png`](after/assets-sheet.png); render 1×/3× diperiksa satu per satu melalui lembar terpisah.
- **Ritme:** referensi memberi lebih banyak ruang pada menu utama dan promo. Flowt mendahulukan saldo, tagihan yang perlu ditangani, pintasan, rekening, dan aktivitas; akibatnya hanya bagian awal pintasan terlihat di viewport pertama.
- **Finishing:** Flowt mempertahankan simbol, palet hijau, copy Bahasa Indonesia, data akun sendiri, shell produk, dan lima slot nav. Logo/nama, warna biru, teks rekening, banner, bentuk ikon, serta urutan referensi tidak disalin.

`imgdiff.py --mode layout --width 390` memberi skor 24.0 dan verdict `different`; ini menandakan perbedaan komposisi layout, bukan nilai kualitas. Diff yang dihasilkan ada di `after/mybca-layout-diff.png`. Ukuran sumber referensi 1179 × 2556 px; rasio/ketinggian setelah normalisasi setara dengan capture Flowt.
