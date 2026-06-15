# Bubbly: guide for coding agents

Bubbly is a one-to-one chat app: accounts by email or Google, contact import and live messages.
Read this file first, then the doc you need:

| Doc | What it answers |
| --- | --- |
| [docs/status.md](docs/status.md) | What works, what is half done, what doesn't exist |
| [docs/roadmap.md](docs/roadmap.md) | Bugs to fix and features to build, in order |
| [docs/architecture.md](docs/architecture.md) | How the code is organised and how data moves |
| [docs/design.md](docs/design.md) | Colours, type and rules for any screen |
| [docs/api.md](docs/api.md) | Every HTTP route and socket event |
| [docs/decisions.md](docs/decisions.md) | Why things are the way they are |
| [README.md](README.md) | Setup, commands and deployment |

## Working method

Documentation comes first in this repository.

1. **Before a feature or a larger fix:** find or add its entry in `docs/roadmap.md`. If it needs a plan, write `docs/plans/<name>.md`: the goal, the approach, the files to change, and how to test it.
2. **While building:** if you choose between real alternatives, add an entry to `docs/decisions.md`.
3. **When done:** update `docs/status.md`, remove the entry from the roadmap, and update `docs/api.md` or `docs/architecture.md` if they changed. Delete the plan.

If the docs and the code disagree, the code is right. Fix the doc in the same change.

## Layout

- `fe/`: Next.js 16 App Router frontend (package `bubbly-frontend`). Docs for the installed version: `fe/node_modules/next/dist/docs/`
- `ws/`: uWebSockets.js backend, HTTP and WebSocket (package `ws`)
- `shared/`: types and zod schemas used by both (package `shared-types`), imported as `@shared/...`

## Commands (run from the root)

- `pnpm install` once for everything. Use pnpm only, never npm or yarn.
- `pnpm dev`, or `pnpm dev:fe` / `pnpm dev:ws`
- `pnpm typecheck`, `pnpm lint`, `pnpm build`: all three must pass before you finish
- `docker compose up -d`, `pnpm db:migrate`, `pnpm db:seed` for a local database. **The seed deletes all data first.**

There are no automated tests yet.

## Rules that prevent real bugs

- **uWebSockets.js:** read everything you need from `req` before the first `await`. It is invalid afterwards. More traps in [issueFaced.md](issueFaced.md).
- **Response headers:** return `status` and `headers` from the controller; the wrappers write them in the right order. Don't call `res.writeStatus` in a controller.
- **Saving a message:** always use `saveMessage()` inside a transaction, so the chat's `lastMessage*` fields stay correct, then `sendToUsers()` to push it.
- **Types used by both sides** go in `shared/`, never copied. A new npm package used there must be in `shared/package.json`.
- **Validation:** new request bodies get a zod schema in `shared/types/body/`, checked with `safeParse` in the controller.
- **Never log** PINs, one-time codes, login links, cookies, tokens or whole user rows. The one exception is `email.config.ts`, which prints emails in development.
- **Emails** only go out through `configs/email.config.ts`, which sends nothing outside production. Call `limitEmails()` first. Never put text a user typed into an email.
- **Phone numbers are not confirmed.** Never use one to decide who somebody is, and never show an account’s full email address to someone who only knows its number.
- **Never print or commit `.env` values.**

## Style

- `ws/`: no semicolons. `fe/` and `shared/`: semicolons. Prettier is set up in `fe/` and `ws/`.
- Files in `ws/` are named by role: `x.controllers.ts`, `x.route.ts`, `x.middleware.ts`.
- A controller file that starts with `_` is only a list of ideas, not working code. Remove the `_` when you build it.
