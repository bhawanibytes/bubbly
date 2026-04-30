import { BookUser, CircleOff, LockOpen, Trash2 } from "lucide-react";
import type { Metadata } from "next";
import { Row } from "@components/site/Row";

export const metadata: Metadata = {
    title: "Privacy",
    description: "What Bubbly stores about you, why, and how to remove it.",
};

const EMAIL = "bhawanibytes@gmail.com";

const SHORT = [
    [CircleOff, "No ads, no tracking, nothing sold"],
    [BookUser, "Contacts are read, never changed"],
    [LockOpen, "Messages aren’t end-to-end encrypted"],
    [Trash2, "Ask by email to delete your data"],
] as const;

export default function Privacy() {
    return (
        <div className="mx-auto max-w-180 pt-10 pb-14 md:pt-13">
            <h1 className="text-[2.375rem] leading-[1.1] font-semibold tracking-tight">
                Privacy
            </h1>
            <ul className="my-8 grid gap-2.5 md:grid-cols-2">
                {SHORT.map(([Icon, text]) => (
                    <li
                        key={text}
                        className="bg-field flex items-center gap-3 rounded-xl px-4 py-3.5 font-medium"
                    >
                        <Icon aria-hidden className="size-5 shrink-0" />
                        {text}
                    </li>
                ))}
            </ul>
            <Row title="Your account">
                <p>
                    Your name, phone number and PIN. The PIN is hashed, never
                    saved as readable digits. People you chat with see your
                    number, not your name.
                </p>
            </Row>
            <Row title="Your messages">
                <p>
                    The text, the time and who is in the chat. Whoever runs
                    Bubbly could technically read them.
                </p>
            </Row>
            <Row title="Trying it without an account">
                <p>
                    What you write is saved like any other message, in a trial
                    only you can open. It stops working after a day and is then
                    deleted. You can also end it in settings, which deletes it
                    at once.
                </p>
            </Row>
            <Row title="Google contacts">
                <p>
                    Only if you import them: names and numbers, your Google
                    email address, and the keys Google gives Bubbly to read
                    contacts. They show your chats by name, only to you, and let
                    you log in with Google.
                </p>
                <p>
                    You can take the permission back in your{" "}
                    <a href="https://myaccount.google.com/connections">
                        Google account
                    </a>
                    . Contacts already imported stay until you ask to have them
                    deleted.
                </p>
                <p>
                    Bubbly’s use and transfer of information received from
                    Google APIs follows the{" "}
                    <a href="https://developers.google.com/terms/api-services-user-data-policy">
                        Google API Services User Data Policy
                    </a>
                    , including the Limited Use requirements.
                </p>
            </Row>
            <Row title="In your browser">
                <p>
                    Cookies that keep you logged in and protect the Google
                    login, and your choice of light or dark.
                </p>
            </Row>
            <Row title="Who else handles it">
                <p>
                    Vercel (site), Render (server), Neon (database), Upstash
                    (codes and limits), Twilio (SMS) and Google (login and
                    contacts).
                </p>
            </Row>
            <Row title="See or delete your data">
                <p>
                    Write to <a href={`mailto:${EMAIL}`}>{EMAIL}</a> with your
                    account’s phone number.
                </p>
            </Row>
            <p className="text-soft border-line border-t pt-5 text-[15px]">
                Last changed on 30 April 2026
            </p>
        </div>
    );
}
