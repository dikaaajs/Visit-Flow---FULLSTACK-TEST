# Visit Flow

Prototype full-stack manajemen rencana dan aktivitas kunjungan untuk kebutuhan tes rekrutmen Software Developer.

## Status

Project foundation sedang disiapkan. Fitur aplikasi akan dikembangkan secara bertahap melalui fase implementasi dan pengujian.

## Tech stack

- Next.js App Router, React, TypeScript
- Tailwind CSS v4 dan shadcn/ui
- Supabase PostgreSQL
- Supabase Storage untuk foto profil
- Prisma ORM
- Auth.js (Credentials) untuk autentikasi
- Zod, React Hook Form, TanStack Query
- Vitest untuk unit dan integration tests

## Persyaratan

- Node.js 20.9+
- npm
- Project Supabase dengan PostgreSQL dan Storage
- Environment variables berdasarkan `.env.example`

## Menjalankan project

1. Install dependencies: `npm install`
2. Salin `.env.example` menjadi `.env` dan isi kredensial lokal.
3. Generate Prisma Client: `npm run db:generate`
4. Jalankan migrasi: `npm run db:migrate`
5. Isi data demo: `npm run db:seed`
6. Jalankan aplikasi: `npm run dev`

> Perintah migrasi dan seed akan dapat digunakan setelah schema dan seed pada fase database selesai.

## AI usage disclosure

AI digunakan sebagai alat bantu untuk perencanaan, scaffolding, implementasi, dan penulisan dokumentasi. Detail penggunaan dan bagian yang dibantu AI akan diperbarui secara transparan setelah implementasi selesai.

## License

Project ini dibuat untuk keperluan technical recruitment assessment.
