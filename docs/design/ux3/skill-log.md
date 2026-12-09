# Log skill UX-3

| Skill | Bukti penggunaan | Temuan / keputusan |
|---|---|---|
| unslop | Pass Direction serta review Home, Tambah, Chat dan layar utama; daftar larangan UX-3 | Tiap warna, pola, dan ilustrasi punya fungsi hierarki atau identitas; hindari ornamen lepas |
| frontend-design | Direction v3 dan komposisi hero/kartu | Arus Zamrud memisahkan hero, saldo dan badan halaman |
| ui-ux-pro-max | Referensi domain style, typography, color, chart dan UX; audit referensi | Ukuran sasaran dicatat di `reference-analysis.md`; sumber owner tetap menang |
| last30days | Permintaan riset tren aplikasi bank dan keluhan Indonesia | Host menahan query skill pada gerbang plan; tidak dianggap bukti riset runtime |
| web-design-guidelines | Review layar dan axe E2E | Target sentuh, kontras, fokus, label, dan hierarki diperiksa ulang |
| vercel-composition-patterns | Selektor, header, galeri aset | Komposisi memakai komponen terpisah tanpa API prop boolean yang membesar |
| vercel-react-best-practices | Perubahan komponen React | Data tetap melalui hook/repository; grafik tetap client-only |
| next-best-practices | Baca panduan Next lokal sebelum perubahan | App Router dan API Next mengikuti dokumentasi versi yang terpasang |
| replica-design | Audit warna/kontras | Primer hue 157° dibanding biru referensi 207°; hasil kontras disertakan saat final |
| replica-diff | Screenshot sebelum/sesudah dan sandingan | Referensi bank menjadi tolok ukur kedalaman, bukan tata letak yang disalin |
| replica-brand | Sweep nama/aset | Sweep final dijalankan pada `src/` dan `public/` |
| replica-test | Rute, transaksi, akun, laporan, chat dan model | Skenario produk masuk ke suite Playwright |
| humanizer | Microcopy UI, persona dan deskripsi model | Teks pendek, Bahasa Indonesia, tanpa janji finansial kosong |
| gemini-api-dev | Pemetaan model untuk fase integrasi berikutnya | Registry hanya memetakan env; UX-3 tidak memanggil Gemini dan key tetap server-only |
| webapp-testing | Playwright capture, state model, viewport | Capture after dan guard perilaku masuk di `tests/e2e/ux3.spec.ts` |
| systematic-debugging | Debug menu chat, ID/tanggal, saldo, test/layout | Overflow filter laporan berasal dari minimum content sizing; filter mobile jadi satu kolom |
| ponytail | Sepanjang perubahan | Memakai token, primitif, repository dan seed yang sudah ada |
| verification-before-completion | Verifikasi terakhir sebelum laporan | Tidak membuat klaim hijau sebelum keluaran perintah tersedia |
| find-skills | Inventaris kebutuhan aset, ikon, motion, aksesibilitas | Tidak memasang skill tambahan: SVG React + Lucide + audit aksesibilitas yang tersedia sudah cukup |

Panduan skill project-local yang relevan sudah diikuti. Penginstalan skill tambahan tidak diperlukan.

## Riset terkini

- Benchmark perbankan 2026 menilai kelengkapan alur, UX, kepercayaan dan kontrol keamanan; kualitas perjalanan ujung-ke-ujung lebih penting daripada sekadar daftar fitur. Ini mendukung pintu masuk Home yang kontekstual dan batas otorisasi AI di server. [Sia, International Mobile Banking Benchmark 2026](https://www.sia-partners.com/en/insights/publications/sias-2026-international-mobile-banking-benchmark)
- Studi ulasan New JConnect Mobile (2.488 ulasan, April–Agustus 2026) mengelompokkan stabilitas/performa, integritas transaksi/saldo, dan konektivitas sebagai tiga masalah teratas. Ini memperkuat prioritas Flowt pada saldo terhitung dan feedback transaksi yang jelas; temuan studi bukan klaim tentang produk Flowt. [Arfionika & Akbar, Sistemasi (2026)](https://sistemasi.ftik.unisi.ac.id/index.php/stmsi/article/view/7029/0)
- Dokumentasi resmi yang dibuka pada 9 Desember 2026 mencantumkan Gemini 4 Carbon, 4 Neon dan 4 Hydrogen serta menyatakan Interactions API sebagai antarmuka default sejak Juni 2026. Nama/model ketersediaan harus diperiksa lagi saat implementasi Fase 15; UX-3 hanya membuat slot env server dan tidak memanggil API. [Google Gemini API docs](https://ai.google.dev/gemini-api/docs)
