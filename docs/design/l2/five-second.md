# Uji lima detik dan hierarki

## Metode

Screenshot 390×844 dari data demo dibaca pada ukuran asli, lalu dibandingkan dengan versi kabur dan grayscale. Jawaban layar dinilai dari judul, angka/kesimpulan pertama, dan aksi primer yang tetap terbaca tanpa mengandalkan warna.

## Hasil

| Route | Kesimpulan dalam satu kalimat | Petunjuk visual utama | Status |
|---|---|---|---|
| `/home` | Saldo dan arus bulan ini terlihat, lalu pengguna dapat memilih tindakan berikutnya. | Hero saldo, kartu AI, empat ubin akses cepat. | Lulus |
| `/biz/[bizId]` | Posisi kas usaha dan hal yang perlu ditindak terlihat sebelum rincian. | Nama usaha di hero, saldo, daftar tindakan. | Lulus |
| `/assistant` | Flowt AI siap membantu mencatat dan meninjau keuangan. | Robot, sapaan, saran, kolom tanya. | Lulus |
| `/biz/[bizId]/ai` | Flowt AI menjawab pertanyaan tentang workspace bisnis yang terlihat. | Nama bisnis, sapaan, saran, komposer. | Lulus |
| `/transactions` | Daftar transaksi dapat dicari dan difilter. | Judul, pencarian, filter, kelompok tanggal. | Lulus |
| `/budget` | Sisa batas pengeluaran periode ini terlihat lebih dulu. | Bulan, sisa budget, progres dan rincian. | Lulus |
| `/onboarding` | Empat langkah menjelaskan produk dan membuka pendaftaran atau login. | Logo, ilustrasi, judul, satu kalimat, aksi. | Lulus |

Snapshot kabur/grayscale tersedia sebagai `five-second-*.png`. Penilaian menyasar hierarki; snapshot bukan pengganti pengujian kegunaan dengan pengguna.
