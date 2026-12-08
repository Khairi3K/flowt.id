# ADR 0001: Stack aplikasi

- Status: diterima
- Tanggal: 2026-12-08

## Keputusan

Fase 2 memakai Next.js 16.5.1 App Router dengan Turbopack, React 19.3.1, TypeScript 6.0.3 strict, Tailwind CSS 4.3.5, dan pnpm 10.12.4. Lingkungan memakai Node.js 26.10.0 (LTS). UI disiapkan untuk shadcn/ui berbasis Radix; belum ada komponen shadcn yang ditambahkan.

Dependensi runtime saat ini: TanStack Query 5.108.7, Zustand 5.1.0, Zod 4.6.7, date-fns 4.4.0, lucide-react 1.89.0, react-hook-form 7.93.0, @hookform/resolvers 7.0.12, dan Recharts 3.11.3. Radix UI dipakai untuk Slot 1.5.3, Alert Dialog 1.2.4, Dialog 1.3.4, Switch 1.4.4, dan Tabs 1.2.4; Sonner 2.0.8 menangani toast. Vitest 5.1.2, Testing Library, Playwright 1.65.2, dan axe-core/playwright 4.14.1 menjadi alat verifikasi.

## Konteks

Stack mengikuti `AGENTS.md`. Next 16 memakai Turbopack secara default, sehingga flag `--turbopack` yang tidak lagi tersedia pada generator tidak diperlukan. Lint dijalankan melalui ESLint flat config karena Next 16 tidak menyediakan lagi perintah `next lint`. Komponen dasar menggabungkan Radix yang disalin dan dikustom lewat token Flowt; galeri aksesibilitas dijalankan dengan axe-core.

## Konsekuensi

- Data fase frontend disimpan melalui repository local di browser.
- Recharts 3.11.3 ditambahkan pada Fase 8; grafik diisolasi di komponen client-side agar halaman tidak mengimpor komponen Recharts mentah.
- Paket untuk animasi dan Gemini sengaja ditunda sampai fase pemakaiannya. React Hook Form 7.93.0 dan @hookform/resolvers 7.0.12 ditambahkan pada Fase 4.
- Node.js minimal ditetapkan `>=26.10.0` agar sesuai runtime pengembangan fase ini.
