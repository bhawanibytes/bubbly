# Decisions

Newest first. Each entry: what was decided, why, and what would change it.

## Accounts by email address, not phone number

Confirming a phone number needs an SMS. Every provider we looked at wanted a prepaid amount, identity papers or a payment card, and it limited Bubbly to Indian numbers. An email address is free to confirm and works everywhere, and Google has already confirmed its own.

A phone number can still be added, so that people who only know that can find you. Nobody checks it, so it never proves who someone is: see "Finding people" in [architecture.md](architecture.md). With confirmed numbers, those rules could be relaxed.

## A trial without an account

Signing up needed an Indian phone number at that time, so most people who open the site couldn't see the app. An account is still a lot to ask from someone who only wants a look. Now anyone can start a trial: their own temporary account with sample people. It uses the real chats, tables and socket, so it shows the app and not a copy of it.

One shared demo account would have been simpler, but visitors would read each other's messages. A trial can't reach real users, because nobody knows who is behind it.

## Requests go through the frontend

The site started on free addresses, `vercel.app` and `onrender.com`, and the backend still has one. Browsers treat those as different sites and don't share a login cookie between them. `SameSite=None` would allow it, but Safari and private windows block such cookies.

So the browser only talks to `/api` on the frontend, and Vercel passes it on. The socket can't go that way and uses a 30-second ticket. With an own domain for both this keeps working and nothing has to change.

## New design, and the backend wakes itself

The old home page was a template with invented reviews and features the app didn't have. The new one shows the product: a sample chat you can type in. The rules are in [design.md](design.md).

A bright pink version came first. It was modern but too loud for an app people open many times a day, so the app is now grey and only people have colour. The layout was picked from three samples. The other two were a plain two-column layout in blue, and a single narrow column that got crowded with many chats.

The "Wakeup the Backend" button is gone. The login and signup pages send a request as soon as they open, which wakes the backend, and show a message only if it takes long.

## pnpm workspace, without Turborepo

**Problem.** `fe` and `ws` were installed separately and imported `../shared` directly. That worked while `shared` held only types, because types disappear when the code is built. When `shared` began to use zod for validation, both apps failed with `Cannot find module 'zod'`: Node looks for packages in the folders above the importing file, and `shared` had none installed.

**Decision.** One pnpm workspace. `shared` is a package with its own `zod`, and there is a single lockfile at the root.

**Why not Turborepo.** The workspace is what fixes sharing. Turborepo runs on top of a workspace and adds caching and task ordering, which two small apps don't need yet. If builds become slow or more packages appear, it can be added later without moving any code.

## The browser gives a message its id

The answer to a sent message can get lost although the message was saved. "Try again" then saved it twice. Now the browser makes the id (a UUID) before sending, and `saveMessage()` returns the saved message when that id already exists.

## Messages go out over HTTP and come in over the socket

Sending reuses the routes, sign-in check and error handling that already exist, and the sender gets a clear success or failure. The socket only delivers. Typing indicators may need messages from the client; add them as separate small events then.

## uWebSockets.js 20.70, for Node 22, 24 and 26

uWebSockets.js is a native module. Each release contains one compiled file per Node version, so a new Node major needs a new release of the library. Version 20.52 stopped at Node 24. Node 26 support arrived in 20.67, which dropped Node 20 and 25.

The compiled files also need glibc 2.38 or newer. Render's Node runtime has 2.36, so the backend runs there from its own image, `ws/Dockerfile`, based on Debian 13.

**When upgrading Node:** check the uWebSockets.js release notes first, then update the version in `ws/package.json`, `engines` in the root `package.json` and `ws/Dockerfile`.

## Backend on Render, frontend on Vercel

uWebSockets.js needs a long-running server, which Vercel's functions are not. The cost is a slow first request when the backend has been asleep.
