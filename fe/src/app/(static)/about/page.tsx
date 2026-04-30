import type { Metadata } from "next";
import SendDemo from "@components/site/SendDemo";
import { TryButton } from "@components/site/TryButton";
import { ButtonLink } from "@components/ui/Button";

export const metadata: Metadata = {
    title: "How it works",
    description:
        "Send a message and follow it from one phone to the other. How Bubbly works, and what it is built with.",
};

const SOLVED = [
    [
        "5 wrong PINs, 15 minutes to wait",
        "Four digits alone are easy to guess.",
    ],
    ["Two addresses, one login", "The site and server share a sign-in."],
    ["Never the same message twice", "Even after a lost connection."],
];

const STACK = [
    ["Browser", ["Next.js", "React", "Redux Toolkit", "Tailwind CSS"]],
    ["Server", ["Node.js", "uWebSockets.js", "TypeScript"]],
    ["Data", ["Postgres", "Drizzle", "Redis"]],
    ["Services", ["Twilio SMS", "Google"]],
] as const;

export default function About() {
    return (
        <div className="mx-auto max-w-220 pt-10 pb-16 md:pt-13">
            <h1 className="text-[2.375rem] leading-[1.1] font-semibold tracking-tight md:text-center">
                Follow a message
            </h1>
            <p className="text-soft mt-3 mb-8 text-lg text-pretty md:text-center">
                Send one, then turn off Meera’s internet and send another.
            </p>
            <SendDemo />
            <dl className="grid gap-x-5 gap-y-6 pt-12 md:grid-cols-3">
                {SOLVED.map(([title, text]) => (
                    <div key={title}>
                        <dt className="font-semibold">{title}</dt>
                        <dd className="text-soft">{text}</dd>
                    </div>
                ))}
            </dl>
            <h2 className="mt-14 text-2xl font-semibold tracking-tight">
                Built with
            </h2>
            <dl className="mt-4 flex flex-col gap-3">
                {STACK.map(([part, tools]) => (
                    <div
                        key={part}
                        className="flex flex-col gap-1.5 md:flex-row md:items-center"
                    >
                        <dt className="text-soft w-24 shrink-0">{part}</dt>
                        <dd className="flex flex-wrap gap-1.5">
                            {tools.map((tool) => (
                                <span
                                    key={tool}
                                    className="bg-field rounded-lg px-3 py-1.5 font-medium"
                                >
                                    {tool}
                                </span>
                            ))}
                        </dd>
                    </div>
                ))}
            </dl>
            <div className="mt-12 flex flex-wrap items-center gap-3">
                <TryButton />
                <ButtonLink
                    href="https://github.com/bhawanibytes/bubbly"
                    external
                    variant="quiet"
                >
                    Read the code
                </ButtonLink>
            </div>
        </div>
    );
}
