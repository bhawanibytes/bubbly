"use client";

import { Database, Server } from "lucide-react";
import { useEffect, useState, type ReactNode } from "react";
import { Bubble, TimeLabel } from "@components/chat/Bubble";
import { Avatar } from "@components/ui/Avatar";
import Button from "@components/ui/Button";

const TEXTS = ["On my way", "Save me a seat", "Two more minutes"];
const STEP_TIME = 1100;

type Stage = "sending" | "saved" | "arrived";
type Message = { id: number; text: string; stage: Stage };

const Phone = ({
    name,
    number,
    messages,
    children,
}: {
    name: string;
    number: string;
    messages: ReactNode;
    children: ReactNode;
}) => (
    <section className="panel flex flex-col p-4">
        <h3 className="flex items-center gap-3 font-semibold">
            <Avatar id={number} name={name} />
            {name}
        </h3>
        <div className="flex h-44 flex-col justify-end pt-3 pb-4">
            {messages}
        </div>
        {children}
    </section>
);

/** Joins two boxes, and is dark while a message travels along it. */
const Wire = ({ isBusy }: { isBusy: boolean }) => (
    <span
        aria-hidden
        className={`mx-auto h-5 w-0.5 self-center rounded-full transition-colors md:h-0.5 md:w-8 ${
            isBusy ? "bg-text" : "bg-soft/30"
        }`}
    />
);

/** Follows a message from one person to the other, also when one is offline. */
export default function SendDemo() {
    const [messages, setMessages] = useState<Message[]>([]);
    const [isOnline, setIsOnline] = useState(true);

    const sending = messages.find(({ stage }) => stage === "sending");
    const saved = messages.filter(({ stage }) => stage === "saved");
    // one message moves one step at a time
    const next = sending ?? (isOnline ? saved[0] : undefined);

    useEffect(() => {
        if (!next) return;
        const stage = next.stage === "sending" ? "saved" : "arrived";
        const timer = setTimeout(
            () =>
                setMessages((all) =>
                    all.map((m) => (m.id === next.id ? { ...m, stage } : m))
                ),
            STEP_TIME
        );
        return () => clearTimeout(timer);
    }, [next]);

    const send = () =>
        setMessages((all) => {
            const id = (all.at(-1)?.id ?? -1) + 1;
            const text = TEXTS[id % TEXTS.length];
            return [...all.slice(-2), { id, text, stage: "sending" }];
        });

    const explain = () => {
        if (!messages.length) return "Press send and follow the message.";
        if (sending) return "You see it at once, while it is on its way.";
        if (!isOnline && saved.length)
            return "Meera is offline, so the message waits in the database.";
        if (!isOnline) return "Meera is offline. Send something now.";
        if (saved.length)
            return "The server checks that you belong to this chat, and saves it.";
        return "It arrives over a connection that stays open. No refresh.";
    };

    return (
        <div className="bg-page rounded-[1.4rem] p-2.5">
            <p
                role="status"
                className="flex min-h-14 items-center justify-center px-3 pb-2.5 text-center font-medium text-balance"
            >
                {explain()}
            </p>
            <div className="grid md:grid-cols-[1fr_auto_auto_auto_1fr]">
                <Phone
                    name="You"
                    number="+919000000005"
                    messages={messages.map(({ id, text, stage }) => (
                        <div key={id} className="animate-arrive flex flex-col">
                            <Bubble
                                isMine
                                className={`mt-1 transition-opacity ${stage === "sending" ? "opacity-60" : ""}`}
                            >
                                {text}
                            </Bubble>
                            {stage === "sending" && (
                                <TimeLabel isMine>Sending...</TimeLabel>
                            )}
                        </div>
                    ))}
                >
                    <Button onClick={send} disabled={Boolean(sending)}>
                        Send a message
                    </Button>
                </Phone>
                <Wire isBusy={Boolean(sending)} />
                <section className="panel flex flex-col items-center justify-center gap-1 px-7 py-5 text-center md:w-44">
                    <Server aria-hidden className="mb-1 size-7" />
                    <h3 className="font-semibold">Server</h3>
                    <p className="text-soft flex items-center gap-1.5 text-sm">
                        <Database aria-hidden className="size-4" />
                        {saved.length
                            ? `${saved.length} waiting`
                            : "Nothing waiting"}
                    </p>
                </section>
                <Wire isBusy={!sending && isOnline && saved.length > 0} />
                <Phone
                    name="Meera"
                    number="+919000000002"
                    messages={
                        <>
                            {messages
                                .filter(({ stage }) => stage === "arrived")
                                .map(({ id, text }) => (
                                    <Bubble
                                        key={id}
                                        className="animate-arrive mt-1"
                                    >
                                        {text}
                                    </Bubble>
                                ))}
                            {!isOnline && (
                                <p className="text-soft pt-2.5 text-center text-sm">
                                    Connection lost. Reconnecting...
                                </p>
                            )}
                        </>
                    }
                >
                    <Button
                        variant="quiet"
                        onClick={() => setIsOnline(!isOnline)}
                    >
                        Turn internet {isOnline ? "off" : "on"}
                    </Button>
                </Phone>
            </div>
        </div>
    );
}
