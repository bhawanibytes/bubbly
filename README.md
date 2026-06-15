# Bubbly

A real-time chat app. Sign up with Google or your email address, import your contacts and talk to them live.

- **Frontend:** Next.js, React, Redux Toolkit, Tailwind CSS
- **Backend:** uWebSockets.js, Drizzle, PostgreSQL, Redis, Resend
- **Both:** TypeScript and zod, shared through one pnpm workspace

Working on the code? Start with [AGENTS.md](AGENTS.md) and [docs/status.md](docs/status.md).

## Run it locally

You need Node 22, 24 or 26, [pnpm](https://pnpm.io) and Docker.

```bash
pnpm install

cp ws/.env.example ws/.env
cp fe/.env.example fe/.env

docker compose up -d   # Postgres and Redis
pnpm db:migrate        # create the tables
pnpm db:seed           # optional test data, deletes everything else first

pnpm dev               # app on http://localhost:3000, API on http://localhost:4000
```

If you already have a `ws/.env`, its `DATABASE_URL` must match the password in `docker-compose.yml`.

**Signing in:** the home page has a trial that needs no account. Seeded users have the PIN `1234`, for example `bob.smith@example.com` and `charlie.brown@example.com` (`ws/seed.ts` lists them all, every third one is not verified). No email is sent locally: codes and login links are printed in the backend’s terminal.

To chat with yourself, use a second browser or a private window for the second user.

## Commands

| Command | What it does |
| --- | --- |
| `pnpm dev` | Run both apps (`dev:fe` and `dev:ws` run one) |
| `pnpm build` | Production build of both |
| `pnpm typecheck` | Check types everywhere |
| `pnpm lint` | Lint the frontend |
| `pnpm db:generate` | Write a migration after changing `ws/src/db/schema` |
| `pnpm db:migrate` | Apply the migrations to the database in `ws/.env` |
| `pnpm db:push` | Apply the schema without migrations, for databases that were made this way |
| `pnpm db:seed` | Replace all data with test data |

## Deploy

Both apps need the whole repository, because they share code and one lockfile. Always install from the root.

**Backend (Render, `bubbly-api-qfcx.onrender.com`).** It can't run on Vercel, because it is a long-running server with a native module.

- Runtime: Docker, with the Dockerfile `ws/Dockerfile`. Render's own Node runtime has an older Linux (Debian 12) that can't load uWebSockets.js.
- Root directory and Docker build context: the repository root
- Set every variable from `ws/.env.example`, with `NODE_ENV=production`. From then on, **real emails are sent**.
- `FRONTEND_URL` must be the exact frontend address without a slash at the end. Requests and sockets from other addresses are refused.
- `GOOGLE_REDIRECT_URI` is `https://bubbly.bhawanibytes.space/api/google/callback`: the **frontend** address with `/api`. It must also be in the Google OAuth client.
- For a new database, run `pnpm db:migrate` with the live `DATABASE_URL`. The current live database was made with `pnpm db:push`, so keep using that for it.
- `RESEND_API_KEY` is a key from [Resend](https://resend.com). `EMAIL_FROM` must use a domain that is verified there. With the default, `onboarding@resend.dev`, Resend only delivers to the owner of the Resend account. Without a working email address, people can still sign in with Google.
- `EMAILS_PER_DAY` is the most emails sent in a day, for all users together (90 if not set). Resend’s free plan allows 100.

**Frontend (Vercel, `bubbly.bhawanibytes.space`).** The old address `bubbly.vercel.app` forwards to it.

- Root directory: `fe`, with "Include files outside the root directory" turned on
- The DNS is at Cloudflare. The records for Vercel and Resend must be "DNS only", not proxied.
- Set the variables from `fe/.env.example`. `NEXT_PUBLIC_BACKEND_URL` is the address on Render, without a slash at the end. It is written into the build, so deploy again after changing it.

**The two addresses may be on different domains.** The browser sends requests to `/api` on the frontend, which passes them on, so the login cookie belongs to one site. See [architecture.md](docs/architecture.md).

**Too many tries while testing sign-up or login?** Clear the local limits with `docker compose exec redis redis-cli flushall`.

The free backend sleeps when idle, and the first request takes about 30 seconds or more. The login and signup pages wake it up as soon as they open.
