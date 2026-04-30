# Bubbly

A real-time chat app. Sign up with your phone number, import your Google contacts and talk to them live.

- **Frontend:** Next.js, React, Redux Toolkit, Tailwind CSS
- **Backend:** uWebSockets.js, Drizzle, PostgreSQL, Redis, Twilio
- **Both:** TypeScript and zod, shared through one pnpm workspace

Working on the code? Start with [AGENTS.md](AGENTS.md) and [docs/status.md](docs/status.md).

## Run it locally

You need Node 22, 24 or 26, [pnpm](https://pnpm.io) and Docker.

```bash
pnpm install

cp ws/.env.example ws/.env
cp fe/.env.example fe/.env

docker compose up -d   # Postgres and Redis
pnpm db:push           # create the tables
pnpm db:seed           # optional test data, deletes everything else first

pnpm dev               # app on http://localhost:3000, API on http://localhost:4000
```

If you already have a `ws/.env`, its `DATABASE_URL` must match the password in `docker-compose.yml`.

**Signing in:** the home page has a trial that needs no account. Seeded users have the PIN `1234`. Working numbers are 9000000001, 9000000002, 9000000004, 9000000005, 9000000007 and 9000000008. If you sign up instead, no SMS is sent: the code is printed in the backend's terminal.

To chat with yourself, use a second browser or a private window for the second user.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run both apps (`dev:fe` and `dev:ws` run one) |
| `pnpm build` | Production build of both |
| `pnpm typecheck` | Check types everywhere |
| `pnpm lint` | Lint the frontend |
| `pnpm db:push` | Apply the schema to the database in `ws/.env` |
| `pnpm db:seed` | Replace all data with test data |

## Deploy

Both apps need the whole repository, because they share code and one lockfile. Always install from the root.

**Backend (Render, `bubbly-api-qfcx.onrender.com`).** It can't run on Vercel, because it is a long-running server with a native module.

- Runtime: Docker, with the Dockerfile `ws/Dockerfile`. Render's own Node runtime has an older Linux (Debian 12) that can't load uWebSockets.js.
- Root directory and Docker build context: the repository root
- Set every variable from `ws/.env.example`, with `NODE_ENV=production`. From then on, **sign-ups send real SMS**.
- `FRONTEND_URL` must be the exact frontend address without a slash at the end. Requests and sockets from other addresses are refused.
- `GOOGLE_REDIRECT_URI` is `https://bubbly.vercel.app/api/google/callback`: the **frontend** address with `/api`. It must also be in the Google OAuth client.
- For a new database, run `pnpm db:push` once with the live `DATABASE_URL`. Don't use `migrate`: one migration is missing.
- `SMS_PER_DAY` is the most codes sent in a day, for all users together (50 if not set).

**Frontend (Vercel, `bubbly.vercel.app`).**

- Root directory: `fe`, with "Include files outside the root directory" turned on
- Set the variables from `fe/.env.example`. `NEXT_PUBLIC_BACKEND_URL` is the address on Render, without a slash at the end. It is written into the build, so deploy again after changing it.

**The two addresses may be on different domains.** The browser sends requests to `/api` on the frontend, which passes them on, so the login cookie belongs to one site. See [architecture.md](docs/architecture.md).

**Too many tries while testing sign-up or login?** Clear the local limits with `docker compose exec redis redis-cli flushall`.

The free backend sleeps when idle, and the first request takes about 30 seconds or more. The login and signup pages wake it up as soon as they open.
