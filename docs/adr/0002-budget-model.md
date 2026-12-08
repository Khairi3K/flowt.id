# ADR 0002: Model total dan alokasi budget

- Status: diterima
- Tanggal: 2026-12-09

## Konteks

Model Fase 2 menyimpan batas kategori dengan `categoryId` dan satu baris `categoryId: null` yang dihitung hanya untuk transaksi tanpa kategori. Model ini tidak memiliki total bulanan yang menaungi alokasi. Fase 9 memerlukan satu total per bulan, alokasi kategori di dalam total tersebut, dan satu sisa turunan untuk transaksi yang tidak dialokasikan.

## Keputusan

- `categoryId: null` adalah total bulanan. Satu bulan hanya boleh memiliki satu total.
- Setiap `categoryId` adalah alokasi dan unik per bulan. Jumlah limit alokasi tidak boleh melebihi total.
- Sisa tanpa kategori adalah `total - jumlah alokasi`; jumlah ini tidak disimpan sebagai baris Budget tersendiri.
- Limit Budget menggunakan mata uang dasar IDR. Ini sesuai mata uang gabungan aplikasi saat ini; profil belum menyediakan pilihan mata uang dasar.
- Repository lokal berpindah dari `flowt:data:v1` ke `flowt:data:v2`. Saat v2 belum ada, data v1 dimigrasikan, seluruh profil/akun/transaksi/tagihan/target/kurs dipertahankan, dan budget dikonversi ke IDR.
- Baris budget kategori lama dengan ID duplikat digabung dengan menjumlahkan limitnya. Baris `categoryId: null` lama menjadi total; total hasil migrasi adalah nilai terbesar antara total lama dan jumlah alokasi. Ini mempertahankan seluruh limit kategori tanpa membuang angka total lama saat masih memadai. Key v1 disimpan sebagai cadangan sampai pengguna mengosongkan data.

## Alternatif yang ditolak

- Mempertahankan `categoryId: null` sebagai budget tanpa kategori akan membutuhkan field total baru dan membuat dua sumber untuk nilai sisa.
- Menurunkan alokasi lama agar muat di total lama dapat mengurangi batas yang pernah disimpan pengguna.
- Menolak data lama karena model berubah akan menghilangkan data keuangan lokal.

## Dampak

- Total dan rincian kategori dihitung dengan satu invariant dan baris tanpa kategori selalu diturunkan.
- Data lama tetap tersedia. Jika jumlah alokasi lama lebih besar daripada total lama, nilai total dinaikkan saat migrasi agar semua alokasi tetap sah; hal ini mengubah arti baris null lama yang sebelumnya hanya membatasi transaksi tanpa kategori.
- Clear data menghapus kedua key. Penyimpanan berikutnya hanya menulis versi v2.
