# Roadmap

Work from the top. When something is done, move it to [status.md](status.md).

## Before a real launch

1. **Rate limits.** Codes, PINs and SMS are limited for each number, and SMS for everyone together. Add a limit for each visitor, and restrict the allowed countries in Twilio.
2. **Database migrations.** `ws/drizzle` has no migration for the `contacts` table, so `migrate` alone gives a broken database. `db:push` works. Create the missing migration and choose one method for development and production.
3. **Google contacts.** Contacts are sensitive data, so Google only lets approved test users import them until it has reviewed the app.
   - For development: add people in Google Cloud under "Google Auth Platform", "Audience", "Test users".
   - Local use and the live site each have their own Google client.
   - For everyone: submit the app for verification. The privacy policy it needs is at `/privacy`. Keep that page true when the app stores something new.

## Bugs

- `POST /fetch-messages` never returns messages. Finish it as part of pagination, or remove it.
- A contact who joins Bubbly later still has `available_on_platform = false`, because it is only set at import.
- Only Indian (+91) numbers can sign up, log in or be typed in the search box.

## Features, in suggested order

1. Use the refresh token, so people aren't signed out after a day
2. Load messages in pages instead of all at once
3. Unread counts in the chat list
4. Search inside messages (in the database)
5. Profile: name and picture
6. Read receipts, typing indicator and online status over the socket
7. Group chats
8. Let people delete their account and imported contacts themselves. The privacy page asks them to send an email for now.

## Technical

- Automated tests for sign-in, live delivery and socket access
- Redis pub/sub, if the backend ever runs as more than one instance
- Correct the misspelled names `SLAT_ROUNDS` and `contactIntergration`. The first also needs changing where the backend is hosted
