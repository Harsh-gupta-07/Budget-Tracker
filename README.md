# Budget Tracker

A personal budgeting app: set a monthly budget for each spending category, log expenses, and get reminded before bills are due.

- **Frontend:** Next.js 16 (App Router), React 19, Tailwind CSS 4 + daisyUI, Recharts
- **API:** Express 5 (`server/`)
- **Database:** PostgreSQL via Prisma 7
- **Auth:** email + password (bcrypt), session in an httpOnly JWT cookie

## Features

- Monthly budgets per category, with spending computed from your expenses for any month
- Expense log with search, category filter and pagination
- Bill reminders (one-time, weekly, monthly, yearly). **Mark paid** records the expense and moves a repeating reminder to its next due date
- Dashboard with totals, over-budget warnings and charts
- **Demo account:** one click creates a private sandbox with three months of sample data. It is deleted on logout or after 24 hours
- Account settings: change password, delete account

## Getting started

Requires Node.js 20.19+ and a PostgreSQL database.

```bash
cp .env.example .env   # then fill in DATABASE_URL and JWT_SECRET
npm install            # also runs `prisma generate`
npm run db:deploy      # apply migrations
npm run dev            # Next.js on :3000, API on :4000
```

Open http://localhost:3000.

## Scripts

| Script | What it does |
| --- | --- |
| `npm run dev` | Runs the Next.js dev server and the API (with `--watch`) together |
| `npm run build` | Generates the Prisma client and builds the Next.js app |
| `npm start` | Runs the built Next.js app and the API together |
| `npm test` | Unit tests for the API's date logic and validation |
| `npm run db:migrate` | Create and apply a new migration after editing `prisma/schema.prisma` |
| `npm run db:deploy` | Apply pending migrations (production) |

## How it fits together

The browser only talks to the Next.js app. Next.js rewrites `/api/*` to the Express server (`API_URL`, default `http://localhost:4000`), so the session cookie is first-party and no CORS setup is needed. `proxy.js` sends visitors without a session cookie away from `/dashboard` before anything renders. The API checks the session on every request.

```
app/            Next.js pages (landing, login, signup, onboarding, dashboard/*)
Components/     UI components and modals
lib/            Client helpers (API client, formatting, constants)
server/         Express API: routes/, lib/ (sessions, validation, demo data), test/
prisma/         Schema and migrations
```

## Deploying

Run the API anywhere Node runs (Render, Railway, Fly.io, a VPS) with `DATABASE_URL`, `JWT_SECRET` and `NODE_ENV=production`, plus `TRUST_PROXY` if it sits behind a load balancer. Run `npm run db:deploy` once per release. Deploy the Next.js app (for example on Vercel) with `API_URL` pointing at the API.
