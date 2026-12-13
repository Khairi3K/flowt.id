# Integrasi dengan mode Pribadi

Rute Pribadi tidak berubah selain chip workspace dan entri yang disebut eksplisit pada I1–I9. Satu bisnis tidak pernah otomatis menambah saldo gabungan Pribadi. Izin bisnis tidak membaca data pribadi pemilik.

| Alur | Pribadi | Bisnis |
|---|---|---|
| I3 Setoran modal | Transaksi `owner_flow` keluar; dikecualikan dari income/expense | Jurnal Dr Kas / Cr Modal Pemilik; tertaut ke sisi pribadi |
| I3 Prive | Transaksi `owner_flow` masuk; dikecualikan dari income/expense | Jurnal Dr Prive / Cr Kas; tertaut ke sisi pribadi |
| I4 Pindah ke bisnis | Transaksi sumber ditandai dipindahkan dan tidak dihitung lagi; ada undo 5 detik | Salinan sebagai draf dengan akun/kategori/tanggal sumber, perlu konfirmasi |
| I4 Pindah ke pribadi | Saldo usaha tidak berubah sampai pengguna mengonfirmasi sisi pribadi | Sumber bisnis ditandai dipindah tanpa membuat pendapatan/beban ganda |

I1 menambahkan chip switcher di header Home, tetap terlihat tanpa bisnis. I2 menampilkan ringkasan bisnis satu per satu tanpa menggabungkan saldo. I5 opsi “Sertakan ekuitas bisnis” mati secara default dan hanya menampilkan satu baris aset bila diaktifkan. I6 Flowt AI memakai workspace aktif dan meminta “gabungan” secara eksplisit. I7 paket Pribadi dan Bisnis terpisah. I8 freelancer diarahkan ke bisnis perorangan, bukan mode baru di Pribadi. I9 pengaturan global tetap global; pengaturan usaha berada di route bisnis.

```mermaid
flowchart LR
  P[Pribadi] -->|owner_flow: modal| B[Bisnis]
  B -->|owner_flow: prive| P
  P -.->|pindahkan, perlu konfirmasi| B
```

Semua alur lintas workspace harus idempoten, tertaut dua sisi, dan tercakup unit/integration test sebelum status lengkap.
