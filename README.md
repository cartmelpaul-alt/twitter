# Twitter clone

A Twitter-like app built with Next.js (App Router), TypeScript, Tailwind CSS, and Prisma on Postgres.

## Stack

- **Next.js 16** with the App Router and Turbopack
- **TypeScript**
- **Tailwind CSS 4**
- **Auth.js v5** (email or username + password, JWT sessions, bcrypt hashes)
- **Prisma 7** with the `pg` driver adapter, against **Postgres 17** (Docker)
- **ESLint** + **Prettier** (with the Tailwind class-sorting plugin)
- **GitHub Actions** CI: format check, lint, typecheck, migrations, build

## Getting started

Requirements: Node 22+, npm, and Docker.

```bash
cp .env.example .env      # database URL + AUTH_SECRET
npx auth secret           # writes a real AUTH_SECRET to .env.local
npm install               # also runs `prisma generate`
npm run db:up             # start Postgres in Docker
npm run db:migrate        # apply migrations
npm run db:seed           # optional: sample users alice, bob, carol (password: password123)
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
| `npm run db:seed`      | Load sample users, follows and posts           |
| `npm test`             | Unit + database tests (needs a migrated DB)    |

## Project layout

```
prisma/schema.prisma     Data model: User, Post, Follow, Like
prisma/migrations/       SQL migrations
src/app/                 App Router pages and layouts
src/auth.ts              Auth.js config (credentials provider)
src/app/signup, login    Sign-up and log-in pages
src/app/[username]/      Public profile pages (/<username>)
src/app/settings/        Edit name, bio and avatar URL
src/app/actions/         Server actions (auth, profile, posts)
src/lib/session.ts       getCurrentUser() / requireUser() helpers
src/lib/validation.ts    Zod schemas (usernames, sign-up, profile)
src/lib/db.ts            Shared Prisma client
src/lib/feed.ts          Home and profile feed queries (cursor pagination)
src/app/[username]/      Profile pages
tests/                   node:test suites, run with tsx
src/generated/prisma/    Generated Prisma client (gitignored)
```

## Data model

- **User**: username (the @handle, 3-15 chars of a-z, 0-9, _), email, bcrypt password hash, display name, bio (160 chars), avatar URL
- **Post**: up to 280 characters, belongs to a user
- **Follow**: follower → following, composite key
- **Like**: user → post, composite key

## Auth

- Sign up at `/signup`, log in at `/login` with email or username. Log out from the top bar.
- Server code gets the signed-in user with `getCurrentUser()` (returns `{ id, username } | null`) or `requireUser()` (redirects to `/login`). Both read the session cookie, so with Cache Components call them inside a `<Suspense>` boundary.
- Profiles live at `/<username>`, so top-level route names (login, signup, settings, api, ...) are reserved as usernames in `src/lib/validation.ts`. Add new top-level routes there too.

## Roadmap

1. Scaffold (this)
2. Auth and profiles
3. Posting and the home timeline
4. Follows and likes
