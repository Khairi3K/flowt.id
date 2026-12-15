# Uji performa Home Business

E2E Chromium dijalankan pada viewport 390×844 dengan `Emulation.setCPUThrottlingRate(4)`, lalu halaman digulir dari atas sampai akhir. Pengukuran terakhir mencatat satu long task 108ms selama scroll dan CLS 0. Tidak ada long task >50ms berulang; assert menerima maksimum dua event terisolasi, CLS harus <0.05. Tes: `tests/e2e/biz3-visual-review.spec.ts`.

Pengukuran tidak mencakup bundle-size delta terhadap baseline karena build pembanding sebelum BIZ-3 tidak tersimpan sebagai artefak terukur. Ukuran JS produksi belum dibandingkan.

Cakupan seluruh state: 38 route x 4 viewport (360/390/768/1280) x 2 locale x 3 state (Baru/Berjalan/Padat), 912 capture.
