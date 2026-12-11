# Perbandingan sebelum/sesudah UX-4

- Screenshot sebelum: [`before/`](before/) dari commit `cbd9093`. Untuk kolom `en`, worktree pembanding hanya diberi cookie locale dan pemilih kamus Inggris agar tata letak lama dapat dibandingkan pada locale yang sama. Perubahan tampilan UX-4 tidak diterapkan pada worktree pembanding.
- Screenshot sesudah: [`after/`](after/), dibangkitkan dari implementasi UX-4 terkini.
- Matriks mencakup 35 route ? 4 lebar ? 2 locale ? 2 kondisi. Manifest: [`coverage.json`](coverage.json).
- Contact sheet 390px: [`Indonesia`](after-contact-sheet-id.png) dan [`English`](after-contact-sheet-en.png). State pengguna baru: [`Indonesia`](first-run/contact-sheet-id.png) dan [`English`](first-run/contact-sheet-en.png).
- Bukti interaksi tambahan: [`evidence/390/`](evidence/390/).

## Review visual

Contact sheet memperlihatkan lokalisasi Inggris masih parsial: beberapa layar utama menampilkan label Indonesia, termasuk Akun, Pengaturan, dan state bantuan; nama data demo berbahasa Indonesia juga belum dialihkan. Hijau gelap tetap dominan di Home/navigasi; variasi permukaan belum konsisten; direction A/B belum dirender; detail serta halaman bantuan/legal belum diperiksa per state. Semua 35 baris rubrik masih belum diberi skor. Baseline auth untuk `/login`, `/masuk`, `/daftar`, dan `/lupa-password` ditangkap sebelum onboarding selesai sehingga guard mengarahkannya ke onboarding; screenshot sesudah telah diperbaiki, dan sel baseline auth perlu direkam ulang agar perbandingan state setara.

Screenshot matriks merekam state demo terisi; ini bukan pengganti screenshot state error, dialog, dan seluruh state form. Lima route keadaan pengguna baru ditangkap terpisah.
