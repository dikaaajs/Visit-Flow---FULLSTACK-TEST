# Visit Flow

Prototype full-stack manajemen rencana dan aktivitas kunjungan untuk kebutuhan tes rekrutmen Software Developer.

## Tech stack

- Next.js App Router, React, TypeScript
- Tailwind CSS v4 and shadcn/ui
- Supabase PostgreSQL and Supabase Storage
- Prisma ORM
- Auth.js Credentials with JWT sessions
- Zod, React Hook Form, TanStack Query
- Vitest

## Requirements

- Node.js 20.9+
- npm
- Supabase project with PostgreSQL
- Supabase Storage bucket named `profile-avatars` (public bucket for avatar image URLs)
- Environment variables copied from `.env.example`

## Setup

```bash
npm install
npx skills add shadcn/ui
npx shadcn@latest init --preset b5X7wQHi30 --template next --pointer
```

Then configure `.env` using your Supabase project values. Never commit `.env` or expose `SUPABASE_SECRET_KEY` to browser code.

```bash
npx prisma generate
npx prisma migrate dev --name init
npm run db:seed
npm run dev
```

Open http://localhost:3000.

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

Change demo passwords before any public deployment. The seed creates fictional entities and visit activity records only.

## Roles

- **ADMIN**: manage users and roles, entities, and all activities.
- **MANAGER**: view and manage activities, assign visits to active Sales accounts; cannot manage users.
- **SALES**: view and update only activities assigned to their account; can edit their own profile.

Role checks are enforced in server-side handlers and page loaders. Client-side visibility is not treated as authorization.

## API overview

- `GET /api/health`
- `GET /api/entities`
- `GET /api/activities` (search, segment, status, inclusive date range, pagination)
- `POST /api/activities`
- `PATCH /api/activities/:id`
- `GET|POST /api/users` (Admin)
- `PATCH /api/users/:id`
- `POST /api/users/:id/avatar` (own profile only)
- `GET /api/dashboard/summary`

All protected endpoints require an authenticated session.

## Current implementation status

This repository is being developed in phases. Some screens and API capabilities are still in progress. Do not treat the current branch as a completed assessment submission until build, tests, Supabase integration, and end-to-end role checks have been run.

## AI usage disclosure

AI is used as an implementation assistant for planning, scaffolding, coding, test drafting, and documentation. The final disclosure should be reviewed and updated to accurately describe the actual assistance used before submission.

## Assessment data

All seeded names, organizations, accounts, and visit records are fictional and are not related to Mabel's internal systems.
