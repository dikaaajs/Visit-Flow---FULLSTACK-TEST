# Visit Flow

Prototype aplikasi web full-stack untuk merencanakan, mencatat, dan memantau aktivitas kunjungan tim lapangan. Proyek ini dibuat untuk memenuhi **Tes Rekrutmen Software Developer – Prototype Manajemen Kunjungan**.

> Seluruh nama pengguna, entitas, dan aktivitas pada aplikasi merupakan data fiktif untuk kebutuhan demonstrasi. Proyek ini tidak menggunakan kode, data, desain, API, kredensial, maupun resource internal MabelHub.

## Daftar Isi

- [Demo online](#demo-online)
- [Fitur](#fitur)
- [Teknologi dan alasan pemilihan](#teknologi-dan-alasan-pemilihan)
- [Kontribusi dan proses pengembangan](#kontribusi-dan-proses-pengembangan)
- [Persyaratan](#persyaratan)
- [Persiapan Supabase](#persiapan-supabase)
- [Instalasi dan menjalankan aplikasi](#instalasi-dan-menjalankan-aplikasi)
- [Akun demo](#akun-demo)
- [Hak akses pengguna](#hak-akses-pengguna)
- [API](#api)
- [Pengujian](#pengujian)
- [Struktur proyek](#struktur-proyek)
- [Keputusan teknis dan batasan](#keputusan-teknis-dan-batasan)
- [Penggunaan AI](#penggunaan-ai)

## Demo online

- **Live Demo:** https://visit-flow-dika.vercel.app/
- **Deployment:** Aplikasi telah di-deploy menggunakan [Vercel](https://vercel.com/).
- **Source Code:** Perubahan terbaru telah di-merge ke branch `main`.

Reviewer dapat mencoba aplikasi melalui live demo di atas. Untuk menjalankan aplikasi secara lokal, ikuti panduan instalasi dan konfigurasi pada README ini.

## Fitur

### Autentikasi dan hak akses
- Login menggunakan email dan password.
- Registrasi publik tidak tersedia; akun dikelola oleh Admin.
- Halaman dashboard dan endpoint API dilindungi autentikasi serta pemeriksaan role di sisi server.
- Role yang tersedia: `ADMIN`, `MANAGER`, dan `SALES`.

### Manajemen rencana dan aktivitas kunjungan
- Menampilkan entitas, segmen, wilayah, tanggal kunjungan, Sales yang ditugaskan, dan status.
- Status kunjungan: `NOT_VISITED` dan `VISITED`.
- Pencarian aktivitas berdasarkan nama entitas.
- Filter segmen `B2G`/`B2B`, status, tanggal mulai, dan tanggal akhir dapat digunakan bersamaan.
- Filter tanggal menggunakan rentang inklusif, termasuk tanggal awal dan akhir.
- Pagination, indikator loading, pesan error, dan empty state.
- Membuat rencana kunjungan dan menetapkan Sales dari daftar akun aktif.
- Mengubah data rencana, mencatat status kunjungan, serta menghapus aktivitas sesuai hak akses.
- Ringkasan dashboard menggunakan data aktivitas dari backend.

### Manajemen entitas dan Sales
- Master data entitas dengan jenis, segmen, dan wilayah.
- Pencarian dan pemilihan entitas menghindari duplikasi berdasarkan kombinasi nama dan jenis.
- API entitas mendukung pencarian dan filter segmen serta dapat menggunakan riwayat kunjungan sebagai fallback pilihan.
- Admin dapat menambah, mengubah, mengaktifkan, menonaktifkan, dan menghapus entitas.
- Entitas yang masih memiliki riwayat kunjungan tidak dapat dihapus agar histori tetap terjaga; gunakan nonaktifkan.
- Nomor telepon/WhatsApp disimpan pada akun User, bukan pada Entity.
- Admin dapat mengisi nomor telepon saat membuat akun; setiap pengguna juga dapat memperbaruinya melalui halaman profil.
- Aktivitas menampilkan Sales yang ditugaskan, termasuk foto profil dan nomor kontak jika tersedia.
- Tombol WhatsApp dan Call pada aktivitas menghubungi User yang ditugaskan, bukan kontak Entity.

### Profil dan pengguna
- Admin dapat mengelola akun, role, dan status aktif pengguna.
- Pengguna dapat memperbarui profil (nama, email, dan nomor telepon), mengganti password, dan mengunggah foto profil.
- Upload foto profil menggunakan Supabase Storage.

## Teknologi dan alasan pemilihan

| Teknologi / Library | Penggunaan dan alasan |
| --- | --- |
| Next.js App Router | Satu aplikasi untuk halaman frontend dan Route Handler API backend, sehingga alur pengembangan dan integrasi lebih sederhana. |
| React 19 | Membangun antarmuka berbasis komponen dan state interaktif. |
| TypeScript | Membantu menjaga konsistensi tipe data antara UI, validasi, dan API. |
| Tailwind CSS v4 | Styling responsif dengan utility class dan konfigurasi desain yang konsisten. |
| shadcn/ui + Radix UI | Komponen UI yang dapat dikustomisasi dan memiliki fondasi aksesibilitas. |
| Remix Icon / Lucide React | Ikon navigasi dan aksi antarmuka. |
| Animate UI / Motion | Animasi transisi dan interaksi agar pengalaman penggunaan lebih jelas. |
| Sonner | Menampilkan notifikasi hasil aksi seperti tambah, ubah, dan hapus data. |
| Supabase PostgreSQL | Database relasional terkelola untuk menyimpan akun, entitas, dan aktivitas. |
| Supabase Storage | Penyimpanan foto profil pengguna. |
| Prisma ORM | Akses database bertipe, pengelolaan skema, migrasi, dan seed data. |
| Auth.js v5 | Mengelola autentikasi dan sesi pengguna. |
| bcryptjs | Melakukan hashing password sebelum disimpan ke database. |
| Zod | Validasi data masuk agar aturan input diterapkan di sisi server. |
| React Hook Form | Mengelola state dan validasi form di sisi frontend. |
| Vitest | Menjalankan unit test untuk aturan bisnis dan fungsi yang diuji. |

Frontend dan backend berada dalam satu proyek Next.js. Data utama tidak disimpan sebagai state permanen di browser; halaman mengambil dan mengubah data melalui API server yang terhubung ke PostgreSQL.

## Persyaratan

Pastikan perangkat sudah memiliki:

- **Node.js 20.19 atau lebih baru**.
- **npm**.
- Git.
- Akun dan project Supabase.
- Database PostgreSQL pada project Supabase.

Periksa instalasi Node.js dan npm:

```bash
node -v
npm -v
```

## Persiapan Supabase

1. Buat project baru di [Supabase](https://supabase.com/).
2. Buka menu **Project Settings → API** untuk mendapatkan Project URL dan Secret Key.
3. Buka bagian koneksi database untuk mendapatkan connection string:
   - `DATABASE_URL`: gunakan connection string Session Pooler jika menjalankan aplikasi pada lingkungan yang membutuhkan connection pooling.
   - `DIRECT_URL`: gunakan koneksi langsung database untuk proses migrasi Prisma.
4. Buat file `.env` di root proyek berdasarkan `.env.example`.

Contoh konfigurasi:

```env
# Supabase PostgreSQL
DATABASE_URL="postgresql://postgres.[PROJECT-REF]:[PASSWORD]@[POOLER-HOST]:6543/postgres?pgbouncer=true&connection_limit=1"
DIRECT_URL="postgresql://postgres:[PASSWORD]@db.[PROJECT-REF].supabase.co:5432/postgres"

# Supabase Storage
NEXT_PUBLIC_SUPABASE_URL="https://[PROJECT-REF].supabase.co"
SUPABASE_SECRET_KEY="[SUPABASE_SECRET_KEY]"

# Auth.js
AUTH_SECRET="[GENERATE_SECRET]"
AUTH_URL="http://localhost:3000"

# App
NEXT_PUBLIC_APP_URL="http://localhost:3000"
```

Ganti seluruh placeholder dengan nilai dari project Supabase milik sendiri. Jangan menggunakan tanda kurung siku sebagai nilai sebenarnya.

Buat secret Auth.js dengan perintah:

```bash
npx auth secret
```

Salin secret yang dihasilkan ke `AUTH_SECRET`.

### Menyiapkan Supabase Storage

1. Buka **SQL Editor** pada dashboard Supabase.
2. Jalankan isi file `supabase/setup-storage.sql`.
3. Script tersebut menyiapkan bucket `profile-avatars` yang digunakan untuk foto profil.

`SUPABASE_SECRET_KEY` hanya boleh digunakan di server. Jangan menambahkan prefix `NEXT_PUBLIC_` pada secret key dan jangan mengunggah file `.env` ke GitHub.

## Instalasi dan menjalankan aplikasi

Jalankan perintah berikut dari direktori utama repository.

### 1. Clone repository

```bash
git clone https://github.com/dikaaajs/Visit-Flow-FULLSTACK-TEST.git
cd Visit-Flow-FULLSTACK-TEST
```

### 2. Install dependency

```bash
npm install
```

### 3. Siapkan environment

Buat file `.env` dan isi variabel sesuai bagian [Persiapan Supabase](#persiapan-supabase).

### 4. Generate Prisma Client

```bash
npx prisma generate
```

### 5. Jalankan migrasi database

```bash
npx prisma migrate deploy
```

Perintah ini menerapkan seluruh migrasi yang tersedia di folder `prisma/migrations` ke database. Migrasi `20261214010000_move_contact_phone_to_user` menambahkan `User.phone` dan menghapus field kontak telepon yang sebelumnya keliru ditempatkan pada `Entity`. Nomor telepon lama yang pernah diisi pada Entity tidak dapat dipetakan otomatis ke User tertentu, sehingga perlu diisi ulang pada akun User yang sesuai.

### 6. Isi database dengan data demo

```bash
npm run db:seed
```

Seed membuat akun demo, 20 entitas fiktif, dan 30 aktivitas kunjungan. Perintah seed dapat dijalankan kembali untuk memperbarui data demo yang dikelola oleh seed.

### 7. Jalankan development server

```bash
npm run dev
```

Buka [http://localhost:3000](http://localhost:3000) pada browser.

### Perintah npm yang tersedia

| Perintah | Fungsi |
| --- | --- |
| `npm run dev` | Menjalankan development server. |
| `npm run build` | Generate Prisma Client dan membuat production build. |
| `npm run start` | Menjalankan hasil production build. |
| `npm run lint` | Menjalankan ESLint. |
| `npm run typecheck` | Memeriksa tipe TypeScript. |
| `npm test` | Menjalankan unit test satu kali menggunakan Vitest. |
| `npm run test:watch` | Menjalankan Vitest dalam mode watch. |
| `npm run db:generate` | Generate Prisma Client. |
| `npm run db:migrate` | Membuat dan menerapkan migrasi saat pengembangan. |
| `npm run db:deploy` | Menerapkan migrasi yang sudah tersedia. |
| `npm run db:seed` | Mengisi database dengan data demo. |
| `npm run db:studio` | Membuka Prisma Studio untuk melihat data database. |

## Akun demo

Gunakan password berikut untuk seluruh akun demo:

```text
VisitFlowDemo!2026
```

| Role | Email | Nama | Nomor demo |
| --- | --- | --- | --- |
| Admin | `admin@visitflow.demo` | Alya Putri | `+6281234500001` |
| Manager | `manager@visitflow.demo` | Bima Pratama | `+6281234500002` |
| Sales | `sales1@visitflow.demo` | Citra Lestari | `+6281234500003` |
| Sales | `sales2@visitflow.demo` | Daffa Ramadhan | `+6281234500004` |
| Sales | `sales3@visitflow.demo` | Eka Saputra | `+6281234500005` |
| Sales | `sales4@visitflow.demo` | Farah Nabila | `+6281234500006` |
| Sales | `sales5@visitflow.demo` | Gilang Prakoso | `+6281234500007` |

Seed juga mengisi foto profil dari URL eksternal yang disediakan dan nomor telepon dummy untuk setiap akun. Nomor tersebut hanya data demonstrasi, bukan nomor kontak sungguhan. Menjalankan ulang `npm run db:seed` akan memperbarui foto profil dan nomor demo pada akun-akun tersebut.

Akun tersebut hanya untuk pengujian lokal. Jangan menggunakan password demo untuk lingkungan produksi.

## Hak akses pengguna

| Fitur | Admin | Manager | Sales |
| --- | :---: | :---: | :---: |
| Melihat ringkasan dashboard | Ya | Ya | Ya |
| Melihat seluruh aktivitas | Ya | Ya | Tidak |
| Melihat aktivitas yang ditugaskan | Ya | Ya | Ya |
| Membuat rencana kunjungan | Ya | Ya | Tidak |
| Mengubah dan menghapus aktivitas | Ya | Ya | Tidak |
| Memperbarui status kunjungan sendiri | Ya | Ya | Ya |
| Mengelola master entitas | Ya | Tidak | Tidak |
| Mengelola akun dan role pengguna | Ya | Tidak | Tidak |
| Mengubah profil dan foto sendiri | Ya | Ya | Ya |
| Mengganti password sendiri | Ya | Ya | Ya |

Pemeriksaan izin dilakukan di backend. Pembatasan tombol pada frontend hanya membantu pengalaman penggunaan dan bukan satu-satunya mekanisme keamanan.

## API

API menggunakan Next.js Route Handlers. Seluruh endpoint di bawah ini menggunakan prefix `/api`.

### Health check

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/health` | Memeriksa status aplikasi/API. |

### Entitas

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/entities` | Mengambil daftar entitas; mendukung pencarian dan filter segmen. |
| POST | `/api/entities` | Menambahkan entitas (Admin). |
| PATCH | `/api/entities/:id` | Mengubah data atau status aktif entitas (Admin). |
| DELETE | `/api/entities/:id` | Menghapus entitas jika belum memiliki riwayat aktivitas (Admin). |

Contoh query:

```http
GET /api/entities?segment=B2G&search=pendidikan
```

### Aktivitas kunjungan

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET | `/api/activities` | Mengambil daftar aktivitas dengan pencarian, filter, dan pagination. |
| POST | `/api/activities` | Membuat rencana kunjungan (Admin/Manager). |
| PATCH | `/api/activities/:id` | Mengubah data aktivitas atau status sesuai hak akses. |
| DELETE | `/api/activities/:id` | Menghapus aktivitas (Admin/Manager). |

Contoh filter gabungan:

```http
GET /api/activities?segment=B2G&status=VISITED&from=2026-03-01&to=2026-03-31&search=melati
```

Contoh membuat rencana kunjungan:

```http
POST /api/activities
Content-Type: application/json

{
  "entityId": "entity-id",
  "assignedToId": "sales-user-id",
  "visitDate": "2026-03-15",
  "notes": "Pertemuan awal"
}
```

Contoh memperbarui status:

```http
PATCH /api/activities/activity-id
Content-Type: application/json

{
  "status": "VISITED"
}
```

### Pengguna dan dashboard

| Method | Endpoint | Keterangan |
| --- | --- | --- |
| GET / POST | `/api/users` | Melihat dan membuat akun pengguna (Admin). |
| PATCH | `/api/users/:id` | Mengubah pengguna oleh Admin atau memperbarui profil sendiri. |
| POST / DELETE | `/api/users/:id/avatar` | Mengunggah atau menghapus foto profil sendiri. |
| PATCH | `/api/users/:id/password` | Mengubah password sendiri. |
| GET | `/api/dashboard/summary` | Mengambil data ringkasan dashboard. |

Nomor telepon dikirim sebagai field `phone` saat membuat akun (`POST /api/users`) atau memperbarui profil/akun (`PATCH /api/users/:id`). Data aktivitas menyertakan `assignedTo.phone` agar UI dapat menyediakan tautan `https://wa.me/` dan `tel:`. Selain health check dan endpoint autentikasi Auth.js, endpoint API memerlukan sesi pengguna yang aktif. Detail payload dan validasi mengikuti implementasi route handler pada source code.

## Pengujian

Proyek ini memiliki unit test otomatis untuk menguji aturan hak akses berdasarkan role pengguna. Pengujian ditulis menggunakan **Vitest** dan berada di `src/lib/permissions.test.ts`.

Jalankan seluruh unit test dengan:

```bash
npm test
```

Atau gunakan mode watch saat mengembangkan:

```bash
npm run test:watch
```

### Cakupan unit test

| Aturan bisnis | Skenario yang diuji |
| --- | --- |
| Pengelolaan pengguna | ADMIN diizinkan; MANAGER dan SALES ditolak. |
| Pengelolaan aktivitas | ADMIN dan MANAGER diizinkan; SALES ditolak. |
| Melihat aktivitas | ADMIN/MANAGER dapat melihat aktivitas lintas pengguna; SALES hanya aktivitas yang ditugaskan kepadanya. |
| Memperbarui aktivitas | ADMIN/MANAGER dapat memperbarui aktivitas; SALES hanya aktivitas miliknya sendiri. |

Test tersebut menguji fungsi permission secara langsung tanpa mengakses database. Ini merupakan **unit test aturan bisnis**, bukan pengujian HTTP endpoint secara end-to-end.

### Pemeriksaan kualitas sebelum pengumpulan

Jalankan semua pemeriksaan berikut:

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

Keterangan:

- **Typecheck** memeriksa kesalahan tipe TypeScript.
- **Lint** memeriksa konsistensi dan potensi masalah pada kode.
- **Unit test** memverifikasi aturan hak akses secara otomatis menggunakan Vitest.
- **Build** memastikan aplikasi dapat dikompilasi untuk production.

GitHub Actions pada repository juga menjalankan pemeriksaan kualitas tersebut, termasuk validasi dan generate Prisma.

### Skenario pengujian manual yang disarankan

1. Login menggunakan masing-masing role dan pastikan halaman yang dapat diakses sesuai hak akses.
2. Buka daftar aktivitas, lalu coba pencarian nama entitas.
3. Terapkan filter segmen, status, tanggal mulai, dan tanggal akhir secara bersamaan.
4. Pastikan tanggal awal dan akhir tetap termasuk dalam hasil filter.
5. Gunakan kombinasi filter yang tidak memiliki hasil dan periksa empty state.
6. Buat rencana kunjungan dengan entitas, tanggal, dan Sales yang valid.
7. Coba mengirim form tanpa field wajib dan pastikan pesan validasi muncul.
8. Ubah status aktivitas menjadi `VISITED`, lalu muat ulang halaman untuk memastikan perubahan tersimpan.
9. Login sebagai Sales dan pastikan Sales hanya dapat mengakses aktivitas yang ditugaskan kepadanya.
10. Uji tambah, ubah, nonaktifkan, dan hapus entitas menggunakan akun Admin.
11. Pastikan entitas yang memiliki riwayat aktivitas tidak dapat dihapus.
12. Uji edit dan hapus aktivitas sesuai role.
13. Buat atau perbarui akun Sales dengan nomor telepon, lalu pastikan nomor tersebut tampil pada aktivitas yang ditugaskan kepada Sales itu.
14. Uji tombol WhatsApp dan Call pada aktivitas; pastikan keduanya mengarah ke nomor User yang ditugaskan.
15. Pastikan form dan daftar Entity tidak lagi meminta atau menampilkan nomor telepon.
16. Uji pembaruan profil termasuk nomor telepon, password, dan upload foto profil.

## Struktur proyek

Gambaran folder utama:

```text
.
├── prisma/
│   ├── migrations/       # Riwayat migrasi database
│   ├── schema.prisma     # Skema model dan relasi
│   └── seed.ts           # Data demo fiktif
├── public/               # Asset statis
├── src/
│   ├── app/
│   │   ├── api/          # Backend API / Route Handlers
│   │   ├── dashboard/    # Halaman dashboard dan fitur utama
│   │   └── ...           # Halaman autentikasi dan halaman lain
│   ├── components/       # Komponen UI
│   └── lib/              # Utilitas, validasi, dan konfigurasi
├── supabase/
│   └── setup-storage.sql # Setup bucket Supabase Storage
├── .env.example          # Template environment variable
└── package.json
```

## Keputusan teknis dan batasan

- **Satu codebase full-stack:** Next.js menangani UI dan API sehingga tidak perlu menjalankan server frontend dan backend secara terpisah.
- **Database relasional:** PostgreSQL dipilih untuk menjaga relasi antara pengguna, entitas, dan aktivitas kunjungan.
- **Validasi backend:** data dari request divalidasi sebelum diproses atau disimpan.
- **Hak akses server-side:** role dan kepemilikan aktivitas diperiksa di endpoint, bukan hanya melalui komponen UI.
- **Histori data:** penghapusan entitas yang masih direferensikan aktivitas ditolak. Penonaktifan menjadi pilihan agar data historis tidak hilang.
- **Data demo:** seed menyediakan data fiktif untuk pengujian lokal; bukan data operasional sungguhan.
- **Penyimpanan:** PostgreSQL Supabase digunakan untuk data utama dan Supabase Storage untuk foto profil. Aplikasi tidak mengandalkan penyimpanan sementara di memori sebagai sumber data utama.
- **Belum untuk produksi:** sebelum digunakan secara nyata, lakukan audit keamanan, rotasi kredensial demo, evaluasi kebijakan akses Storage, backup database, dan pengujian beban.
- **Batasan fitur:** belum tersedia alur reset password melalui email, registrasi publik, integrasi CRM eksternal, notifikasi email, atau integrasi peta.

## Kontribusi dan proses pengembangan

Proyek ini dikerjakan dengan pendekatan **AI-assisted software development**. AI dimanfaatkan secara aktif untuk mempercepat proses analisis, eksplorasi solusi, implementasi, dan debugging. Namun, arah pengembangan, prioritas fitur, keputusan teknis, integrasi, serta verifikasi hasil tetap dikendalikan oleh developer.

### Kontribusi utama

- **Requirement analysis:** menerjemahkan kebutuhan tes menjadi alur kerja, fitur, aturan bisnis, dan kriteria penerimaan yang lebih terstruktur.
- **Full-stack implementation:** mengembangkan alur frontend dan backend dalam Next.js, termasuk halaman dashboard, komponen interaktif, Route Handler API, validasi request, serta integrasi database.
- **Database & data integrity:** merancang relasi Prisma, mengelola migrasi, seed data, dan memperbaiki penempatan field agar sesuai dengan kepemilikan data. Contohnya, nomor telepon ditempatkan pada akun User karena kontak yang ditampilkan adalah Sales yang ditugaskan.
- **Authentication & authorization:** menerapkan autentikasi, role `ADMIN`/`MANAGER`/`SALES`, dan pemeriksaan izin di sisi server.
- **UI/UX implementation:** membangun dan menyesuaikan komponen menggunakan shadcn/ui melalui CLI dengan preset proyek, serta memanfaatkan Animate UI/Motion dan Sonner untuk interaksi, transisi, dan feedback. Tampilan juga disesuaikan untuk berbagai ukuran layar.
- **Quality assurance:** menjalankan typecheck, lint, unit test, Prisma validation/generation, production build, serta pengujian alur berdasarkan role.
- **Engineering workflow:** mengelola perubahan secara bertahap menggunakan branch, commit, Pull Request, dan GitHub Actions untuk membantu menjaga kualitas setiap iterasi.

## Penggunaan AI

AI digunakan secara intensif sebagai rekan bantu teknis selama pengembangan, bukan hanya untuk menghasilkan potongan kode. Pemanfaatannya mencakup:

- **Analisis requirement:** memecah instruksi menjadi fitur, alur pengguna, aturan bisnis, dan acceptance criteria.
- **Perancangan teknis:** mengeksplorasi struktur aplikasi, relasi database, kontrak API, validasi, autentikasi, dan pembagian tanggung jawab frontend/backend.
- **Implementasi:** membantu membuat dan menyempurnakan komponen React, halaman Next.js, Route Handler, query Prisma, migrasi database, unit test, serta dokumentasi.
- **UI development:** membantu penggunaan dan penyesuaian komponen shadcn/ui melalui CLI, termasuk penerapan preset, responsive layout, animasi, dan notifikasi.
- **Debugging:** menganalisis error dari TypeScript, Prisma, API, build, dan runtime dengan konteks kode terkait, lalu menguji perbaikannya secara iteratif.
- **Code review & refinement:** mengevaluasi alternatif solusi, potensi edge case, konsistensi data, akses berdasarkan role, dan dampak perubahan terhadap fitur lain.

### Workflow AI-assisted

1. Memberikan konteks requirement, struktur proyek, dan hasil yang diharapkan.
2. Meminta AI menganalisis masalah serta mengusulkan beberapa pendekatan teknis.
3. Mengimplementasikan perubahan secara bertahap agar ruang lingkup dan dampaknya mudah diperiksa.
4. Meninjau diff dan menyesuaikan output AI dengan pola serta kebutuhan proyek.
5. Menjalankan typecheck, lint, unit test, Prisma checks, dan production build.
6. Menguji alur aplikasi, memperbaiki temuan, lalu menyimpan perubahan melalui commit dan Pull Request.

### Tanggung jawab developer

AI berkontribusi besar dalam mempercepat penulisan kode dan eksplorasi solusi. Meski demikian, output AI tidak langsung dianggap benar atau diterapkan tanpa pemeriksaan. Developer tetap bertanggung jawab atas pemahaman requirement, arahan teknis, keputusan arsitektur, integrasi, pemeriksaan keamanan dan data, pengujian, serta keputusan akhir atas setiap perubahan.

Pendekatan ini menjadikan AI sebagai **productivity multiplier**: membantu mempercepat pekerjaan repetitif dan memperluas eksplorasi teknis, sementara kualitas dan keputusan engineering tetap menjadi tanggung jawab developer.


## Informasi Pengumpulan

- Repository: https://github.com/dikaaajs/Visit-Flow-FULLSTACK-TEST
- Live Demo: https://visit-flow-dika.vercel.app/ (di-deploy menggunakan Vercel).
- Source code terbaru telah di-merge ke branch `main`.
- Reviewer dapat mencoba aplikasi melalui live demo atau menjalankannya secara lokal mengikuti panduan di atas.
- Gunakan akun demo pada bagian [Akun demo](#akun-demo) untuk proses review.
- Pastikan repository dapat diakses oleh reviewer dan jangan mengunggah file `.env`, secret, atau kredensial pribadi.
