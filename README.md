# Twitter clone

A Twitter-like app built with Next.js (App Router), TypeScript, Tailwind CSS, and Prisma on Postgres.

## Stack

- **Next.js 16** with the App Router and Turbopack
- **TypeScript**
- **Tailwind CSS 4**
- **Prisma 7** with the `pg` driver adapter, against **Postgres 17** (Docker)
- **ESLint** + **Prettier** (with the Tailwind class-sorting plugin)
- **GitHub Actions** CI: format check, lint, typecheck, migrations, build

## Getting started

Requirements: Node 22+, npm, and Docker.

```bash
cp .env.example .env      # local database URL
npm install               # also runs `prisma generate`
npm run db:up             # start Postgres in Docker
npm run db:migrate        # apply migrations
npm run dev               # http://localhost:3000
```

## Scripts

| Script                 | What it does                                   |
| ---------------------- | ---------------------------------------------- |
| `npm run dev`          | Start the dev server                           |
| `npm run build`        | Production build                               |
| `npm run start`        | Serve the production build                     |
| `npm run lint`         | ESLint                                         |
| `npm run format`       | Format everything with Prettier                |
| `npm run format:check` | Check formatting (used in CI)                  |
| `npm run typecheck`    | Generate route types and run `tsc --noEmit`    |
| `npm run db:up`        | Start the Postgres container                   |
| `npm run db:migrate`   | Create/apply migrations (`prisma migrate dev`) |
| `npm run db:studio`    | Open Prisma Studio                             |

## Project layout

```
prisma/schema.prisma     Data model: User, Post, Follow, Like
prisma/migrations/       SQL migrations
src/app/                 App Router pages and layouts
src/lib/db.ts            Shared Prisma client
src/generated/prisma/    Generated Prisma client (gitignored)
```

## Data model

- **User**: username, email, display name, bio, avatar
- **Post**: up to 280 characters, belongs to a user
- **Follow**: follower → following, composite key
- **Like**: user → post, composite key

## Roadmap

1. Scaffold (this)
2. Auth
3. Posting and the home timeline
4. Follows and likes
