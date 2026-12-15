# Uji lima detik: DiffCard

**Pertanyaan:** apa yang akan terjadi jika pengguna menekan Terapkan?

**Jawaban yang harus terlihat tanpa membaca paragraf:** ?Sel kosong pada tab Realisasi di Anggaran 2026 akan diisi; sel yang sudah berisi tetap aman.?

Kartu menaruh nama workbook/tab dan jumlah sel di atas mini-diff. Tombol Terapkan baru aktif setelah ringkasan lingkup terlihat. Baris terisi diberi label dan sakelar terpisah. Uji manual pada `diff-draft-id-390.png`: judul tujuan, ringkasan, tabel perubahan, dan aksi berada dalam satu kartu; pada viewport 390px aksi dapat dicapai dengan gulir halaman.

## Abu-abu dan kabur

Perbedaan state memakai label teks dan ikon selain warna: Draf terlihat lewat lingkup dan aksi; diterapkan memakai tanda centang dan kalimat hasil; diurungkan memakai ikon putar balik serta label; peringatan memakai ikon lingkaran-alert dan aksi yang menyebut tindakan. Montase grayscale dan blur rendah tersedia di `visual-audits/` untuk pemeriksaan cepat.
