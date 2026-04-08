import type { ReactNode } from "react";
import { Bubble } from "@components/chat/Bubble";
import { Avatar } from "@components/ui/Avatar";
import { formatNumber } from "@/lib/people";

const CONTACTS = [
    ["+919000000002", "Meera Iyer"],
    ["+919000000000", "Kabir Mehta"],
    ["+919000000004", "Dev Rathore"],
];

const PinPicture = () => (
    <div className="flex flex-col items-center gap-3">
        <span className="bg-panel rounded-xl px-4 py-2.5 font-medium">
            +91 98765 43210
        </span>
        <span className="flex gap-2">
            {[1, 2, 3, 4].map((digit) => (
                <span
                    key={digit}
                    className="bg-panel flex size-11 items-center justify-center rounded-xl"
                >
                    <span className="bg-text size-2.5 rounded-full" />
                </span>
            ))}
        </span>
    </div>
);

const ContactsPicture = () => (
    <div className="panel mt-7 flex w-full max-w-60 flex-col gap-3 self-start p-3">
        {CONTACTS.map(([number, name]) => (
            <span key={number} className="flex items-center gap-3">
                <Avatar id={number} name={name} />
                <span className="min-w-0">
                    <span className="block truncate leading-tight font-semibold">
                        {name}
                    </span>
                    <span className="text-soft text-sm">
                        {formatNumber(number)}
                    </span>
                </span>
            </span>
        ))}
    </div>
);

const ReconnectPicture = () => (
    <div className="panel flex w-full max-w-60 flex-col p-3">
        <Bubble>Did you land?</Bubble>
        <span className="text-soft py-2.5 text-center text-[13px]">
            Connection lost. Reconnecting...
        </span>
        <Bubble>I’m at the exit</Bubble>
    </div>
);

const Feature = ({
    title,
    text,
    children,
}: {
    title: string;
    text: string;
    children: ReactNode;
}) => (
    <li>
        <div
            aria-hidden
            className="bg-page flex h-46 items-center justify-center overflow-hidden rounded-[1.4rem] px-5"
        >
            {children}
        </div>
        <h2 className="mt-3.5 font-semibold">{title}</h2>
        <p className="text-soft text-pretty">{text}</p>
    </li>
);

export const Features = () => (
    <ul className="mx-auto grid max-w-220 gap-x-5 gap-y-9 pt-12 md:grid-cols-3">
        <Feature title="A number and a PIN" text="That’s your whole account.">
            <PinPicture />
        </Feature>
        <Feature title="People you know" text="Import your Google contacts.">
            <ContactsPicture />
        </Feature>
        <Feature title="Nothing gets lost" text="Missed messages catch up.">
            <ReconnectPicture />
        </Feature>
    </ul>
);
