# Pemeriksaan prinsip BIZ-2

`✓` berarti prinsip tampak pada capture atau kontrolnya diperiksa oleh E2E di lebar terkait. Bukti sebelum memakai capture BIZ-1 dalam `docs/design/biz1/coverage/`. Enam screenshot feedback owner yang disebut di brief tidak ada di repo; catatan ini tidak mengklaim telah meninjaunya (lihat `decisions.md`).

| Layar | P1 | P2 | P3 | P4 | P5 | P6 | P7 | P8 | P9 | P10 | P11 | Bukti |
|---|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|:---:|---|
| Home | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step3/`; state baru/berjalan/padat; E2E dan Axe 360/390/768/1280. |
| Penjualan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step4/`; filter, pencarian, kelompok status, empty state dan responsif. |
| Pembelian | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step4/`; daftar dan pembayaran per baris diuji E2E. |
| Penjualan tunai | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step5/cash-sale-*`; input terformat, CTA dan konfirmasi tersimpan diuji. |
| Faktur dan biaya | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step5/`; label CTA spesifik, validasi dan data jurnal diuji. |
| Pindah dana / setoran / prive | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step5/`; konfirmasi, isolasi workspace, dan larangan hitung ganda diuji. |
| Indeks laporan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step6/`; headline, pemilih periode, sparkline dan lima jenis laporan. |
| Detail laporan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step6/`; grafik/rincian sesuai tipe, jurnal sumber dan ekspor diuji. |
| Kas/Bank, Jurnal, Bagan Akun | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step7/`; ringkasan akun, kelompok, reversal, Axe dan responsif. |
| Kontak dan Produk/Jasa | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step7/`; pencarian/filter, dialog tambah, validasi dan detail kontak diuji. |
| Periode/Pajak | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step7/`; status, estimasi bersumber dan aksi periode ditinjau. |
| Flowt AI | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step7/ai-*`; prompt awal, bubble, model, jawaban dan jurnal sumber diuji. |
| Tim, Menu, Pengaturan | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | ✓ | `after/step7/`; pengaturan mode/data, locale id/en dan axe/responsif. |

Capture audit memakai locale Indonesia kecuali yang berakhiran `en`. Montage warna dan grayscale ada di `parity-montage.png` serta `squint-grayscale.png`. Capture menunjukkan tampilan statis; gerak mikro diverifikasi lewat aksi simpan, penutupan dialog, dan pengurangan gerak. Tidak ada screenshot owner yang dibuat-buat.
