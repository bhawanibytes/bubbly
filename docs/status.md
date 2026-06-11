# Status

**Stage:** live as a portfolio project: accounts, contacts and one-to-one chat. For what a real launch still needs, see "Before a real launch" in the [roadmap](roadmap.md).

## Works

- Sign up with Google, or with an email address and a one-time code
- Log in with Google, a PIN or a login link by email
- Try it without an account, with sample people who reply automatically
- Reset a forgotten PIN with a code by email
- Import contacts from Google, or from a .vcf or .csv file
- Add a phone number, not confirmed, to be found by it
- Find someone by typing an email address or a phone number in the search box
- Search chats and contacts by name, email address or number
- Settings: contacts, phone number, light or dark, log out
- Phone, tablet and laptop layouts, in light and dark
- One-to-one chat with live messages, on several tabs at once
- Reconnecting after a lost connection, and catching up on missed messages
- "Sending..." on messages, and "Try again" when one fails, without saving it twice
- Waking a sleeping backend automatically from the login and signup pages, and when a trial starts
- One pnpm workspace with shared types and validation
- Home page, "How it works", privacy and "page not found"
- Emails only in production
- Limits on PINs, codes, emails and searches
- Works with frontend and backend on different domains

All of this was tested in a browser on Node 26 with two users. Signing in and importing contacts work with a real Google account, but that account had no contacts. Importing people was tested with a stand-in for Google (1,200 contacts). **Untested with the real service:** creating an account with Google, and sending an email through Resend.

## Half done

| What | Missing |
| --- | --- |
| Validation with zod | Done for accounts, not for chats and messages |
| Refresh token | Created, never used. People are signed out after 1 day |
| Group chats | Tables and message sending support them. No way to create or manage one |
| Read receipts | Only the table exists |
| Replies | Stored in the database, not shown |
| Profile | No name or picture of yourself in settings. The backend can return the Google profile |
| Search | Finds people, not text inside messages |

## Doesn't exist

Profile pictures, online status, typing indicator, notifications, sending files, editing or deleting messages, blocking, automated tests, end-to-end encryption.
