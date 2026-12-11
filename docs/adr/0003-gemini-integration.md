# ADR 0003: Integrasi Gemini server-side

- Status: diterima, Fase 15.
- Model default: `gemini-4-hydrogen` untuk chat dan ekstraksi; model ekstraksi dapat dioverride dengan `GEMINI_MODEL_EXTRACT`.
- SDK: `@google/genai` 3.9.0; Interactions API GA (`v1`) untuk SSE dan function calling; structured output untuk receipt/statement.

## Struktur dan alur

`src/server/ai/client.ts` menjadi satu-satunya wrapper SDK. `prompts.ts`, `tools.ts`, `schemas.ts`, dan `extract-schemas.ts` memisahkan persona, tool, dan output terstruktur. `/api/assistant` memvalidasi sesi, skema, ukuran, kuota dan riwayat sebelum membuka SSE. Konteks berisi tanggal Jakarta, akun dan kategori minimum. Data transaksi tetap di DB dan hanya dibaca oleh tool domain ber-scope sesi.

Model hanya dapat membaca data atau menyimpan proposal ke `ai_drafts`. Proposal dikonfirmasi lewat route khusus yang memvalidasi ulang data, kepemilikan dan paket di dalam transaksi DB. File upload diverifikasi magic bytes serta batas ukuran/halaman, dikirim inline hanya selama request, tidak memakai Files API, dan tidak ditulis ke disk/DB.

Interaksi dikirim dengan `store: false`, sehingga Google tidak menyimpan riwayat; riwayat produk tetap berada di DB Flowt per pengguna. Error log hanya metadata request/status/kelas error. Rate limit per-proses mengikuti fondasi Fase 14 dan harus diganti penyimpanan terdistribusi sebelum multi-instance.

## Batas paket

- Chat: Gratis 10 pesan per hari Jakarta; Premium tanpa batas pada konfigurasi fase ini. Burst limit 12 request/menit per user.
- Ekstraksi dokumen: Gratis 3, Premium 30 request per bulan; batas harian 3/10, serta burst limit 3/menit per user.
- Gambar maksimal 8 MiB; PDF maksimal 15 MiB dan 30 halaman. Format yang diterima JPEG, PNG, WebP, dan PDF.
- Draf berumur 24 jam. Hanya konfirmasi eksplisit pengguna yang mengubah data.
- Impor statement dibatasi paket dan ditulis melalui `/api/imports`; penanda batch unik per pengguna memastikan retry tidak menambahkan transaksi ganda.

## Referensi

- [Gemini API models](https://ai.google.dev/gemini-api/docs/models)
- [Interactions API](https://ai.google.dev/gemini-api/docs/interactions)
- [Function calling](https://ai.google.dev/gemini-api/docs/function-calling)
- [Structured output](https://ai.google.dev/gemini-api/docs/structured-output)
