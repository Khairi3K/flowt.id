# Design system Flowt

Status: Fase 3. Sumber visual tetap sembilan screenshot di `reference/`; screenshot komponen dan catatan perbandingan berada di `screens/phase-03/`.

## Arah visual

Tampilan mengikuti aplikasi keuangan mobile-first: header dan aksi utama biru, tombol tambah memakai aksen kuning, latar abu muda, kartu putih, ikon kategori berwarna lembut. Plus Jakarta Sans dipakai untuk seluruh antarmuka. Tidak memakai logo atau ilustrasi produk referensi.

Warna acuan yang disampling dari screenshot: biru `#0058E0`, aksen kuning `#F3B627`, latar `#F5F5F5`, dan kartu `#FFFFFF`. Warna semantik untuk teks pemasukan, pengeluaran, peringatan, label, dan ikon kategori dipilih agar memenuhi WCAG AA; karena itu warna teks semantik lebih gelap daripada warna ilustrasi.

## Token

| Kelompok | Token utama | Ukuran/nilai |
|---|---|---|
| Warna aksi | `primary`, `primary-strong`, `on-primary` | `#0058E0`, `#0047B8`, putih |
| Aksen | `accent`, `on-accent` | `#F3B627`, `#202631` |
| Permukaan | `canvas`, `surface`, `surface-muted`, `surface-tint` | `#F5F5F5`, putih, `#F5F5F5`, `#E7F0FF` |
| Teks | `ink`, `muted` | `#202631`, `#5B6470` |
| Status | `success`, `warning`, `danger`, `info`, `focus` | `#176B45`, `#805500`, `#B42318`, `#0058E0`, `#0058E0` |
| Ukuran teks | display / h1 / h2 / title / body / body-sm / caption | 36 / 28 / 20 / 16 / 16 / 14 / 12 px |
| Tinggi kontrol | kecil / sedang / besar | 44 / 48 / 56 px |
| Ikon | kecil / sedang / besar / ekstra besar | 16 / 20 / 24 / 32 px |
| Radius | row / control / card / panel / pill | 8 / 12 / 16 / 20 / 999 px |
| Gerak | cepat / dasar | 140 / 180 ms |

Palette kategori 12 warna ada di `src/styles/tokens.css` (latar dan warna ikon per kategori). Seluruh token tersedia sebagai custom properties dan utility Tailwind v4 melalui `src/app/globals.css`. Jangan menambahkan nilai warna, ukuran teks, radius, atau bayangan baru langsung pada komponen.

## Komponen dasar

`src/components/ui/` berisi Button, IconButton, Card, Tabs, ChipGroup, Chip, Badge, Input, Textarea, FieldTrigger, Switch, ProgressBar, Avatar, Skeleton, ResponsiveDialog, AlertDialog, Toast, dan Coachmark. Primitif tidak memuat data bisnis. Dialog berpindah dari sheet di layar <640px ke dialog tengah pada layar lebih lebar.

## Pola UI

`src/components/patterns/` berisi Money, AmountInput, PageHeader, MonthSwitcher, PeriodSelect, DateStepper, StatTile, QuickAction, ActionCard, PromoBanner, InsightCard, ListRow, SectionHeader, CategoryIcon, EmptyState, dan SearchField. Pola boleh memakai domain helper dan primitif bersama; jangan mengambil seed atau localStorage dari komponen halaman bisnis. AmountInput menerima integer `amountMinor`; papan angka opsional ditampilkan ketika `showKeypad` aktif.

`src/components/illustrations/` memuat ilustrasi SVG React orisinal untuk maskot dan empty state. Avatar demo memakai ilustrasi monogram milik proyek di `public/avatar-demo.svg`.

## Penggunaan dan aksesibilitas

- Gunakan skala tipografi dan utility token (`text-body`, `text-h2`, `size-control-md`, dan seterusnya).
- Area kontrol minimal 44px, input punya label, tombol ikon punya nama aksesibel, dan fokus keyboard terlihat.
- Tab menghubungkan trigger dengan panel. Pilihan yang hanya mengganti mode tanpa panel menggunakan group toggle.
- Progress yang lewat 100% dibatasi tampilan visualnya dan diumumkan dengan nilai aslinya; warna status juga disampaikan sebagai teks/nilai.
- Hormati `prefers-reduced-motion`; gerak dekoratif tidak wajib.

## Pemeriksaan

- `contrast-report.md`: 30 pasangan warna diperiksa, tidak ada kegagalan WCAG AA; batas kontrol/fokus 3:1 juga dipakai.
- `screens/phase-03/390/` dan `1280/`: 36 section galeri diuji pada lebar 390×844 dan 1280×800.
- `screens/phase-03/diff/`: perbandingan layout dua spesimen dengan referensi 05 dan 06 (skor 27.1 dan 19.9). Skor ini menandai perbedaan yang terlihat: spesimen Fase 3 belum layar produk lengkap dan memakai monogram/institusi seed; perapian per layar dikerjakan saat fitur fase 4+ dibuat.
- Galeri `/dev/components` hanya tersedia di development dan mengembalikan 404 pada build produksi.
