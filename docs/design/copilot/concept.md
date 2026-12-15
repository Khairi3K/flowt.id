# Konsep Copilot lembar kerja

**Status:** konsep visual BIZ-4. Seluruh koneksi dan perubahan memakai data lokal deterministik.

Copilot membantu tim membaca angka buku Flowt bersama anggaran, target, dan laporan dalam lembar kerja. Pengguna dapat membaca gabungan sumber, menautkan data buku ke sel, atau menyiapkan perubahan. Flowt AI selalu menunjukkan sumber dan tujuan; penulisan berhenti sebagai draf sampai pengguna meninjau serta menyetujuinya.

## Alur utama

1. Flowt AI Business menampilkan baki sumber berisi buku workspace dan lembar kerja yang tersambung, berikut izin serta waktu pembaruan.
2. Pengguna menyambungkan berkas melalui langkah pilih sumber, berkas, tab, dan izin. Izin awal hanya baca.
3. Saran Copilot menghasilkan langkah kerja, jawaban dengan kutipan sumber, pemetaan akun, atau kartu tautan.
4. Usulan isi sel ditampilkan sebagai perbedaan nilai lama dan baru. Pengguna dapat membuka pratinjau penuh, membatalkan, atau menerapkan sel kosong. Penimpaan sel terisi memerlukan persetujuan sakelar yang terpisah.
5. Hasil yang diterapkan memiliki aksi Urungkan dan masuk ke Aktivitas Copilot. Hub serta detail lembar kerja memperlihatkan tautan, izin, status, pratinjau, dan riwayatnya.

## Prinsip antarmuka

- Lingkup sumber, berkas tujuan, dan izin terlihat sebelum pengguna menyetujui perubahan.
- Pratinjau menyebut jumlah sel yang diisi dan ditimpa; perubahan status memakai label dan ikon selain warna.
- Angka memiliki chip sumber yang membuka jurnal atau sel asal.
- Status sinkron memakai waktu pembaruan fixture dan tidak menyamarkan keadaan kedaluwarsa, terputus, konflik, atau izin berakhir.
- Percakapan memakai kartu ringkas; grid lembar kerja dibuka pada pratinjau penuh layar.
- Sumber dapat ditambahkan dari Flowt AI maupun layar data terkait melalui konsep tautan yang sama.

## Batas lingkup

Tidak ada OAuth, koneksi Microsoft/Google, permintaan jaringan, perubahan basis data, kontrak API, model data bisnis, rumus buku, maupun penulisan ke repository finansial. Seluruh perubahan hanya memutasi state Copilot lokal dan dapat direset di galeri development. Nama fitur berada pada satu kunci i18n `copilot.name`; antarmuka memakai istilah “Data buku”, “Bagan Akun”, dan “Lembar kerja”.

Visual mengikuti token Flowt dan arah Bisnis: permukaan terang, aksen hijau semantik, ruang serta radius token, ikon grid dua-tona orisinal, dan angka Plus Jakarta Sans tabular. Robot hanya avatar thinking kecil di langkah kerja. Tidak ada logo vendor atau label mode mock yang terlihat.
