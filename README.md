# Visit Flow

Prototype full-stack manajemen rencana dan aktivitas kunjungan untuk tes rekrutmen Software Developer. Seluruh data demo bersifat fiktif dan tidak terhubung dengan sistem internal Mabel.

## Tech stack

- Next.js 16 App Router, React 19.2, TypeScript
- Tailwind CSS v4 with shadcn/ui configuration and Lucide icons
- Supabase PostgreSQL and Supabase Storage
- Prisma ORM
- Auth.js v5 Credentials with JWT sessions and bcrypt password hashing
- Zod validation and Vitest

## Requirements

- Node.js 20.19+
- npm
- Supabase project with PostgreSQL
- Supabase Storage bucket named `profile-avatars`
- Environment variables copied from `.env.example`

## Local setup

1. Clone this repository and install packages:

   ```bash
   npm install
   ```

2. Configure your Supabase database connection in `.env`. Use the Session Pooler URL for `DATABASE_URL` and the direct connection for `DIRECT_URL`. Generate an Auth.js secret with:

   ```bash
   npx auth secret
   ```

3. Create the public avatar bucket by running the SQL in `supabase/setup-storage.sql` in Supabase SQL Editor. Public read access is intentional for profile photos; uploads are performed through a server route after session validation. Never expose `SUPABASE_SECRET_KEY` in browser code or commit `.env`.

4. Apply the committed Prisma migration and seed fictional demo data:

   ```bash
   npx prisma generate
   npx prisma migrate deploy
   npm run db:seed
   ```

5. Start the application:

   ```bash
   npm run dev
   ```

   Open http://localhost:3000.

### shadcn/ui

The repository includes shadcn configuration at `components.json`. To add or regenerate shadcn components in your local working copy, use the setup commands requested for this project:

```bash
npx skills add shadcn/ui
npx shadcn@latest init --preset b5X7wQHi30 --template next --pointer
```

Review the generated changes before committing them because the app already contains its own Tailwind styling.

## Demo accounts

After running the seed, use password `VisitFlowDemo!2026` with these accounts:

| Role | Email |
| --- | --- |
| Admin | admin@visitflow.demo |
| Manager | manager@visitflow.demo |
| Sales | sales1@visitflow.demo |
| Sales | sales2@visitflow.demo |
| Sales | sales3@visitflow.demo |
| Sales | sales4@visitflow.demo |
| Sales | sales5@visitflow.demo |

Change demo passwords before any public deployment. Seeded users and entities are fictional.

## Roles and permissions

- **ADMIN**: manage user accounts and roles, manage entity master data, view and update all visit activities.
- **MANAGER**: view and manage all visit activities, create plans and assign them to active Sales accounts; cannot manage users or master entities.
- **SALES**: view and update only activities assigned to their account; update their own profile, avatar, and password.

Permissions are enforced in server-side route handlers and protected page loaders. Hiding a button in the UI is not treated as authorization. Inactive users are rejected by refreshed JWT identity checks.

## Features

- Protected login; public registration is disabled.
- Role-aware dashboard and summary cards.
- Entity directory with B2G/B2B segment and historical fallback in the entity API.
- Admin entity creation and activation/deactivation.
- Visit planning assigned to an existing active Sales account (never free-text).
- Activity search, segment/status filters, inclusive date range, and pagination.
- Sales visibility restricted to assigned activities; Sales can update their own visit status.
- Admin account creation, role changes, activation/deactivation, and self-lockout protection.
- Own profile name/email update, password change, and Supabase Storage avatar upload (JPG/PNG/WebP, max 2 MB).
- Soft deactivation instead of deleting users or entities referenced by historical activity.

## API overview

- `GET /api/health`
- `GET /api/entities`
- `POST /api/entities` (Admin)
- `PATCH /api/entities/:id` (Admin)
- `GET /api/activities` (search, segment, status, inclusive date range, pagination)
- `POST /api/activities` (Admin/Manager)
- `PATCH /api/activities/:id` (Admin/Manager or assigned Sales)
- `GET|POST /api/users` (Admin)
- `PATCH /api/users/:id` (Admin or own profile)
- `POST|DELETE /api/users/:id/avatar` (own profile only)
- `PATCH /api/users/:id/password` (own profile only)
- `GET /api/dashboard/summary`

All endpoints except `GET /api/health` and Auth.js handlers require an active authenticated session.

## Tests and quality checks

```bash
npm run typecheck
npm run lint
npm test
npm run build
```

GitHub Actions runs the same checks on pushes to `main` and `feat/**` branches and on pull requests to `main`.

## Dependency audit

The latest CI audit reports four high-severity advisories in the Prisma 6 CLI development-tool dependency tree. The automated fix requires a Prisma 7 major migration, so it was not applied blindly because that changes the Prisma client and database configuration. The Prisma CLI is a development dependency; re-check the audit and plan the Prisma 7 migration before production use.

## Limitations

- No password reset email flow or public registration; account creation is Admin-managed.
- Avatar bucket is public-read by design. Do not upload sensitive images.
- No external CRM, maps, email, or notification integration.
- Run the checks above and configure a real Supabase project before treating the prototype as production-ready.

## AI usage disclosure

AI assistance was used extensively for requirements analysis, architecture, code scaffolding and implementation, validation, test drafting, and documentation. Approximate AI contribution to the initial implementation: **90%**. Human review, Supabase configuration, local verification, and final assessment decisions remain the developer's responsibility. Update this statement if the actual workflow differs.

## Assessment data

All seeded users, organizations, and visit records are fictional. No internal MabelHub data, credentials, APIs, or resources are used.
