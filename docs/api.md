# API

Base URL: `/api` on the frontend. Bodies are JSON. Answers look like `{ success, message, data?, error? }`.
**Auth** means the `accessToken` cookie is required, otherwise the answer is 401.

## Accounts

| Route | Auth | Body | Notes |
| --- | --- | --- | --- |
| `POST /signup` | | `fullname, number, pin` | Sends a code by SMS (printed in development) and returns a `token` for the next step |
| `POST /verify-signup` | | `number, otp, token` | Saves the account and sets the login cookies |
| `POST /login` | | `number, pin` | Sets the login cookies |
| `POST /trial` | | | Creates a trial account and sets the login cookies. Changes nothing when already logged in |
| `POST /logout` | | | Removes the login cookies. Also deletes a trial |
| `POST /forget-pin` | | `number` | Sends a code |
| `POST /verify-forget-pin` | | `number, userOtp` | Returns a `token` for the next step |
| `POST /set-pin` | | `number, userPin, token` | Saves the PIN and logs in. The token works once and for 10 minutes |

Numbers include the country code, such as `+919000000001`. Codes work once and for 10 minutes.

## Chats and messages

| Route | Auth | Body | Notes |
| --- | --- | --- | --- |
| `GET /all-chat-message` | yes | | Everything the dashboard needs: chats, messages, contacts |
| `POST /create-dm-and-message` | yes | `receiverNumber, messageContent, messageType, replyTo` | Reuses the chat if there is one. Pushes `chat:new` |
| `POST /send-dm` | yes | `chatId, content, messageType, replyTo, id` | `id` is a UUID made by the browser. Sending it again doesn’t save it twice. Pushes `message:new` |
| `POST /user/available` | yes | `userNumber` | Is this number on Bubbly? |
| `GET /my-chats` | yes | | Not used by the app |
| `POST /fetch-messages` | yes | `chatId` | Unfinished: always answers without messages |

`GET /socket-ticket` (login needed) returns `{ ticket }` for opening the socket. Sign-up, login, code and trial routes answer `429` after too many tries, with a `message` that can be shown as it is.

A trial account gets `403` for writing to, or looking up, anyone who isn't a sample person.

## Google and contacts

| Route | Auth | Notes |
| --- | --- | --- |
| `GET /google/auth` | yes | Redirects to Google to import contacts |
| `GET /google/login` | | Redirects to Google to sign in |
| `GET /google/callback` | | Google returns here for both |
| `GET /fetch-contacts` | yes | Live contacts from Google. Not used by the app |
| `GET /settings/contacts-details` | yes | The linked Google profile. Not used by the app |

After a failed Google sign-in the user lands on `/login?google=not-linked` or `/login?google=failed`.

After importing contacts the user lands on `/dashboard?google=` with `imported`, `not-allowed` (the contacts box on Google's page was left empty) or `failed`. The last two change nothing. Settings shows the message.

`GET /?from=<url>` is the page that wakes the backend and links back to `from`, if that is on the frontend.

## Socket: `/ws`

Opened with `/ws?ticket=`, from the frontend's `Origin`. The ticket comes from `GET /socket-ticket` and works for 30 seconds. Events are JSON, typed in `shared/types/socket.type.ts`.

| Event | Data | Sent to |
| --- | --- | --- |
| `message:new` | `message` | Every member of the chat, including the sender's other tabs |
| `chat:new` | `chat`, as the receiving user sees it | Both people, on every `/create-dm-and-message` |
