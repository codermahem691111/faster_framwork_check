# Momentum Todo — SolidJS + Fastify + Neon + Drizzle

A small full-stack Todo app. The SolidJS frontend talks to a Fastify API; Fastify stores todos in Neon PostgreSQL through Drizzle ORM.

## Requirements

- Node.js 20 or newer
- pnpm
- A Neon PostgreSQL project and its connection string

## 1. Install dependencies

```bash
pnpm install
```

## 2. Configure Neon

Copy `.env.example` to `.env`:

```bash
cp .env.example .env
```

Open `.env` and replace the placeholder `DATABASE_URL` with your Neon connection string. Keep this file private; never put the database URL in frontend code or commit `.env`.

## 3. Create the database table

```bash
pnpm db:push
```

This uses Drizzle Kit to create/update the `todos` table in the database specified by `DATABASE_URL`.

## 4. Start frontend and backend

```bash
pnpm dev
```

- Frontend: http://localhost:3000
- Backend health check: http://localhost:3001/api/health

The Vite dev server proxies `/api` requests to Fastify.

## Features

- Add, complete, and delete todos
- Filter all / active / completed
- Search todos
- Progress summary
- Neon PostgreSQL persistence

## Notes

- The backend uses Neon's HTTP driver through `@neondatabase/serverless`, which is suitable for simple request/response queries.
- For transactions or session-oriented workloads, use a supported pooled connection approach instead.
- This starter has no user accounts. All todos are currently shared in the single database table. Add authentication and a `user_id` column before using it as a multi-user application.
- `pnpm db:push` is convenient during development. For a production workflow, generate and apply migrations with `pnpm db:generate` and `pnpm db:migrate`.
