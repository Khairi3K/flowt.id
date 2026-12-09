# Revisi UX-5 — hero Home, strip saldo, dan ringkasan bulanan

## Diagnosis dan keputusan

- **Pola Flowt tidak memenuhi lebar host.** SVG memakai `preserveAspectRatio="xMidYMid slice"`, sedangkan CSS memperbesar kanvas dan menggesernya (`inset` negatif/offset serta lebar/tinggi di atas 100%). ViewBox `0 0 720 360` juga berisi path dari x=-72 sampai x=792. Di Home 390px hasilnya mulai pada x=70,2 dengan lebar 409,5px, sehingga sebagian sapuan terpotong dan tidak mengikuti lebar hero. SVG kini memakai tiga kurva kontinu dengan `preserveAspectRatio="none"`; host Home, Flowt AI, promo, dan Premium mengatur SVG tepat sebesar host. Delapan viewport 320–1920px diperiksa.
- Kontras teks putih pada hero diukur dengan warna pola mint ditumpuk konservatif pada semua tiga opacity garis (`.075 + .1 + .18`) di atas token latar: warna hasil RGB `(17, 97, 59)`, rasio **7,51:1**. Ini mewakili kasus tumpang tindih paling terang; pola aktual tidak lebih terang dari simulasi tersebut.
- **Strip saldo memakai pola dekoratif terpisah.** Hiasan SVG dihapus seluruhnya dari strip; aset `account-band-pattern.tsx` yang tidak lagi digunakan ikut dihapus. Band kini memakai dua token hijau searah, tanpa peralihan teal/biru. Transisi dari hero berakhir pada token yang sama dengan awal strip, lalu strip bertemu kartu putih tanpa garis pola.
- **Strip lebih terang dari hero** sejak stop pertamanya, tetapi masih bertransisi lembut karena keduanya hijau gelap. Teks putih pada titik paling terang (ujung strip) diukur di Chromium dari warna hasil render, bukan nilai CSS teoretis: RGB `(9, 129, 88)`, rasio kontras **4,89:1**. Selisih hue kedua warna hasil render **2,98°** (batas 30°). Gradien memiliki tepat dua stop.
- **Ringkasan pemasukan sebelumnya dapat membungkus nilai di samping label.** Label dan nilai berupa elemen inline-flex dalam blok terpisah di grid dua kolom, sehingga label pendek menyisakan ruang sebaris. Empat sel grid eksplisit sekarang memaksa dua label di baris pertama dan dua nilai di baris kedua; E2E mengecek posisi nilai di 320, 360, 390, dan 430px.

## Capture

- Sebelum: `before-b/home-hero-390-dpr3.png`, `before-b/home-390-dpr3.png`.
- Sesudah: `after-b/home-hero-390-dpr3.png`, `after-b/home-strip-390.png`, `after-b/assistant-header-390-dpr3.png`, dan capture Home/AI di direktori viewport `after-b/` (320, 360, 390, 430, 768, 1024, 1280, 1920px). Pemakaian ulang pola pada promo dan Premium tersedia pada 390/1280px.
- Inspeksi visual Chromium: kurva penuh terlihat di Home dan Flowt AI; band bersih tanpa SVG motif; ringkasan tetap dua kolom pada layar kecil. Pengukuran browser dan pemeriksaan bounding box dikunci oleh `tests/e2e/ux5.spec.ts`.
