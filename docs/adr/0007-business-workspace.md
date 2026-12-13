# ADR 0007: Workspace bisnis dan model akuntansi

- Status: diterima untuk sisipan BIZ-1 frontend
- Tanggal: 2026-12-14

## Konteks

Flowt menambah workspace bisnis tanpa mencampur data Pribadi. Mode Sederhana dan Mode Akuntansi harus menyajikan basis data yang sama. Lingkup ini tidak membuat backend/API bisnis.

## Keputusan

- Gunakan `workspaceId` pada semua data, query key, repository method dan rute `/biz/[bizId]/...`. URL merupakan otoritas untuk deep link.
- Simpan data bisnis di repository local terpisah (`flowt:biz:v1`); jangan migrasikan atau ubah data `flowt:data:v2`.
- Simpan jumlah sebagai integer IDR. Laporan internal memakai basis akrual. Saldo/status/aging dihitung dari transaksi.
- Semua posting jurnal berimbang. Jurnal terposting immutable; koreksi menggunakan reversal yang mengacu ke jurnal asal.
- PPN dibulatkan half-up pada total dokumen sesuai skema konfigurasi dan dinyatakan sebagai Estimasi. Konfigurasi memuat sumber, rentang berlaku, subjek, serta aturan dasar pengenaan. Tidak ada tarif di komponen.
- `owner_flow` menghubungkan pergerakan modal/prive di dua workspace, tidak membentuk revenue/expense dan tidak menambah saldo gabungan Pribadi.
- BIZ-1 menyertakan tipe kontrak yang siap diberi implementasi API kemudian, tetapi tidak membuat route, schema database, migration, atau panggilan Gemini bisnis.

## Konsekuensi

- Hak akses dan role gate saat ini hanya preview klien; enforcement server harus diselesaikan pada tahap backend yang diminta terpisah.
- Penyimpanan lokal tidak menyediakan backup, kolaborasi nyata, atau keamanan multi-user.
- Tarif pajak dan kelayakan harus diverifikasi kembali; daftar sumber saat ini ada di `docs/biz/tax-assumptions.md`.
- Reversal dan derived status membutuhkan invariant unit test untuk mencegah hitung ganda.
