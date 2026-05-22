import type { ReactNode } from "react";
import { GoogleLogo } from "@components/auth/GoogleLogo";
import { Bubble } from "@components/chat/Bubble";
import { Avatar } from "@components/ui/Avatar";

const CONTACTS = [
    ["meera@example.com", "Meera Iyer"],
    ["+91 90000 00000", "Kabir Mehta"],
    ["dev@example.com", "Dev Rathore"],
];

const LoginPicture = () => (
    <div className="flex flex-col items-center gap-3">
        <span className="bg-panel flex items-center gap-2.5 rounded-xl px-4 py-2.5 font-medium">
            <GoogleLogo />
            Continue with Google
        </span>
        <span className="bg-panel rounded-xl px-4 py-2.5 font-medium">
            Email me a login link
        </span>
    </div>
);

const ContactsPicture = () => (
    <div className="panel mt-7 flex w-full max-w-60 flex-col gap-3 self-start p-3">
        {CONTACTS.map(([address, name]) => (
            <span key={address} className="flex items-center gap-3">
                <Avatar id={address} name={name} />
                <span className="min-w-0">
                    <span className="block truncate leading-tight font-semibold">
                        {name}
                    </span>
                    <span className="text-soft text-sm">{address}</span>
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
        <Feature title="One click to join" text="With Google or by email.">
            <LoginPicture />
        </Feature>
        <Feature title="People you know" text="From Google or a contact file.">
            <ContactsPicture />
        </Feature>
        <Feature title="Nothing gets lost" text="Missed messages catch up.">
            <ReconnectPicture />
        </Feature>
    </ul>
);
