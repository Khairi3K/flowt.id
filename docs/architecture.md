# Arsitektur

## Aliran data

`UI → hooks TanStack Query → interface Repository → LocalRepository (localStorage)`. Fase 14 akan menambah implementasi API tanpa mengganti komponen. Komponen tidak membaca seed ataupun localStorage secara langsung.

`src/domain/` berisi tipe, schema, dan fungsi murni tanpa React atau I/O. `src/data/seed/` menyimpan seluruh data demo. `src/data/repositories/` mengimplementasikan penyimpanan lokal dan menjadi batas integrasi backend. `src/lib/` memuat helper uang, tanggal, dan random deterministik.

## Peta folder

```text
src/
  app/                 App Router, route groups onboarding/main/focus/dev
  components/
    ui/                 primitif UI tanpa logika bisnis
    patterns/            pola komposisi lintas fitur
    layout/              shell, navigasi, stub halaman
    illustrations/       ilustrasi vektor Flowt
    dev/                 galeri komponen untuk development
  data/
    repositories/        interface dan local adapter
    seed/                institutions, categories, demo
  domain/               types, schemas, perhitungan murni
  features/              logika dan UI per fitur (mulai fase 4)
  i18n/                  pesan id/en dan helper terjemahan
  lib/                   format uang, tanggal, random
  providers/             provider React Query dan repository
  stores/                state UI Zustand
  styles/                design tokens CSS
tests/e2e/               Playwright smoke, galeri, dan route produksi
docs/design/
  reference/              sembilan screenshot hasil crop
  screens/phase-02/       screenshot fondasi
  screens/phase-03/       screenshot dan diff galeri komponen
```

## Batas komponen

- `ui/` berisi kontrol generik dan status aksesibelnya; tidak mengimpor fitur, seed, atau repository.
- `patterns/` menggabungkan primitif, domain helper, dan ikon ke pola lintas fitur. Data transaksi harus disuplai lewat props.
- `features/<nama>/` mengelompokkan UI, hooks, dan logika satu fitur. Fitur tidak mengimpor internal fitur lain.
- `illustrations/` hanya gambar vektor React/SVG orisinal.
- `app/(dev)/dev/components` memakai data seed pada server untuk galeri dev, dan memanggil `notFound()` saat build produksi.

## Route

- `/` memilih `/welcome` atau `/home` berdasar `profile.onboardedAt`.
- `/welcome`, `/login` adalah entry onboarding.
- `(main)` memakai bottom navigation pada layar kecil dan sidebar mulai 1024px.
- `(focus)` untuk `/add`, `/assistant`, dan `/accounts/new`, tanpa navigasi utama.
- Route fitur berikutnya tersedia sebagai stub sesuai nomor fase di tabel fase `AGENTS.md`.
- `/dev/components` hanya untuk pratinjau desain selama development.

## Batas berikutnya

Fase 2 menyiapkan shell, fondasi domain, route, dan data. Fase 3 menambah token desain, primitif, pola, ilustrasi, dan galeri dev. Halaman bisnis, autentikasi, sinkronisasi API, service worker offline, serta integrasi Gemini tetap dibangun pada fasenya masing-masing.
