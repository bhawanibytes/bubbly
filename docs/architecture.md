# Architecture

```
Browser (fe/) ── HTTP: sign in, load chats, send messages ──▶ ws/ ──▶ Postgres (everything)
      ▲                                                        │ └──▶ Redis (one-time codes, Google state)
      └────────── WebSocket /ws: new messages and chats ◀──────┘ ───▶ Twilio, Google
```

Requests go to `/api` on the frontend's own address. `fe/next.config.ts` passes them on to the backend, so the login cookie belongs to the frontend's site. The socket can't go through Vercel, so it connects straight to the backend.

Messages are **sent** over HTTP and **received** over the WebSocket. The socket is one-way: the server ignores anything a client writes to it.

## Backend (`ws/src`)

| Folder | Job |
| --- | --- |
| `server.ts` | Creates the app, registers the socket and the routes |
| `routes/` | URL → middleware → controller |
| `middlewares/auth.middleware.ts` | Reads the `accessToken` cookie, sets `res.user.id` and `res.user.trial`, otherwise answers 401 |
| `wrappers/` | Run a controller and write its answer: status, CORS, headers, JSON. One for requests with a JSON body, one without |
| `controllers/` | The logic. Each returns `{ success, status, message, data?, headers? }` |
| `utils/` | Helpers, listed below |
| `configs/` | Checked environment variables, Redis client, logger, SMS |
| `db/schema/` | Drizzle tables and relations |

Helpers worth knowing:

- `saveMessage(tx, message)`: inserts a message and updates the chat's `lastMessage*` fields
- `getChatForUser(chatId, userId)`: a chat as one user sees it, with the *other* members
- `createAuthCookies({ id, trial })`: the two login cookies. `readLogin(req)` reads them
- `sendToUsers(userIds, event)`, in `socket.controllers.ts`: pushes to every open tab of those users

### How a message travels

1. The composer shows the message at once with an id it makes itself, then calls `POST /send-dm`.
2. `sendDM` checks the sender is a member, saves the message, and publishes `message:new` to every member.
3. Each tab puts the message in the store. `receiveMessage` matches on the id, so nothing appears twice.
4. If the request fails, the message is marked "Not sent". Trying again uses the same id, so the server never saves it twice.

The first message to someone uses `POST /create-dm-and-message`, which creates the chat and publishes `chat:new`.

### The socket

- The browser doesn't send the login cookie to the backend's address. The client first asks `GET /socket-ticket`, then connects to `/ws?ticket=`. A ticket works for 30 seconds. `Origin` must equal `FRONTEND_URL`.
- Every user has a private topic, `user:<id>`, and every tab of that user subscribes to it.
- It is closed after 60 minutes so the login is checked again. The client reconnects by itself.
- Topics live in the memory of one server process. Running two backend instances needs Redis pub/sub between them.

### Signing in

- **Phone:** sign up → code by SMS → account saved. Until then the sign-up waits in Redis, and only the browser that started it can confirm it. After that, phone number and PIN. PINs are hashed with bcrypt. A forgotten PIN: code by SMS → a one-time token for that browser → new PIN.
- **Google:** works for an account that imported Google contacts, which stores its `googleEmail`. Google alone can't create an account, because a phone number is required.
- **Limits** (`utils/rateLimit.ts`, counted in Redis): 5 PINs in 15 minutes and 20 a day, 5 tries per code, 3 codes an hour and 5 a day for each number, and `SMS_PER_DAY` for everyone.
- **Trial:** see below.
- All of them set `accessToken` (valid 1 day) and `refreshToken` (7 days) as HttpOnly cookies. The refresh token isn't used yet.

`/google/callback` serves both contact import and sign-in. The Redis value behind `state` says which: a user id, or `login`.

### Trying it without an account

`POST /trial` creates a user with four contacts and three chats. `utils/trial.ts` holds the sample people and what they say.

- Trial visitors and sample people are normal rows in `users`, with numbers that start with `+0`. No country code does, so the schemas refuse them for signing up and logging in. `isTrialNumber()` is shared with the frontend.
- The login cookie carries `trial: true`. Controllers check `res.user.trial` to refuse real users' numbers and Google, and to let the sample person answer over the socket.
- Limits: 60 trials an hour and 300 a day for all visitors together, 20 messages a minute and 200 a day for each trial, 2,000 characters a message.
- Trials older than 25 hours are deleted when the server starts and every hour. Logging out deletes one at once.

## Database

| Table | Holds |
| --- | --- |
| `users` | Account, hashed PIN, Google email and tokens |
| `chats` | One row per chat, with a copy of the last message for sorting |
| `chat_members` | Who is in which chat |
| `messages` | Messages; `reply_to` is stored but not used in the app |
| `message_status` | Delivered/read per person; only the seed writes to it |
| `contacts` | Imported Google contacts. `available_on_platform` is from the time of import |

## Frontend (`fe/src`)

See [design.md](design.md) for the visual rules.

- `app/(static)`: home, `/about` and `/privacy`, inside `SiteFrame`. `app/(app)`: login, signup, forgotten PIN and dashboard, inside the Redux provider.
- `features/<name>/`: a Redux slice and its RTK Query API. `chats/chatSlice.ts` holds all chats and messages.
- `features/chats/useChatSocket.ts`: the live connection. It retries after 1, 2, 4... up to 30 seconds, and reloads all chats on every connect, so missed messages appear.
- `sections/`: the dashboard's two columns, `Sidebar` and `MainContent`. Phones show one at a time.
- `components/`: `site/`, `home/`, `auth/`, `chat/`, and `ui/` for the pieces they share.
- `lib/people.ts` turns phone numbers into names, initials and colours. `lib/theme.ts` handles light and dark.

The dashboard loads every chat with all its messages in one request, `GET /all-chat-message`.
