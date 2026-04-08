"use client";

import { useState } from "react";
import { Bubble } from "@components/chat/Bubble";
import { SampleMessages } from "@components/chat/SampleMessages";
import { SendButton } from "@components/chat/SendButton";
import { Avatar } from "@components/ui/Avatar";

const NUMBER = "+919000000002";

/** The chat screen with a made-up conversation, to try before signing up. */
export default function ChatPreview() {
    const [sent, setSent] = useState<string[]>([]);
    const [draft, setDraft] = useState("");

    return (
        <section
            aria-label="Try the chat"
            className="bg-page mx-auto max-w-220 rounded-[1.4rem] p-2.5"
        >
            <div className="panel">
                <header className="flex items-center gap-3 px-4 pt-3.5 pb-1 md:px-5">
                    <Avatar id={NUMBER} name="Meera Iyer" />
                    <div>
                        <h2 className="leading-tight font-semibold">
                            Meera Iyer
                        </h2>
                        <p className="text-soft text-sm">+91 90000 00002</p>
                    </div>
                </header>
                <div className="mx-auto max-w-175 px-4 pb-4 md:px-0">
                    <SampleMessages />
                    <div className="flex flex-col pb-5">
                        {sent.map((text, i) => (
                            <Bubble
                                key={i}
                                isMine
                                className="animate-arrive mt-1"
                            >
                                {text}
                            </Bubble>
                        ))}
                    </div>
                    <form
                        className="bg-field focus-within:outline-text flex items-center gap-2 rounded-2xl p-1.25 focus-within:outline-2"
                        onSubmit={(e) => {
                            e.preventDefault();
                            const text = draft.trim();
                            if (!text) return;
                            setSent([...sent.slice(-2), text]);
                            setDraft("");
                        }}
                    >
                        <input
                            value={draft}
                            onChange={(e) => setDraft(e.target.value)}
                            maxLength={200}
                            placeholder="Message Meera"
                            aria-label="Try a message"
                            className="placeholder:text-soft h-10.5 min-w-0 flex-1 bg-transparent px-3 outline-none"
                        />
                        <SendButton disabled={!draft.trim()} />
                    </form>
                </div>
            </div>
        </section>
    );
}
