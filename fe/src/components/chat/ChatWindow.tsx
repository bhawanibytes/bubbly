import { useEffect, useRef } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import type { PendingMessage } from "@features/chats/chatSlice";
import { useOpenChat } from "@features/chats/useOpenChat";
import { useSendMessage } from "@features/chats/useSendMessage";
import type { Person } from "@shared/types/response/user.type";
import { Avatar } from "@components/ui/Avatar";
import { formatAddress, nameOf } from "@/lib/people";
import { dayLabel } from "@/lib/time";
import { BackButton } from "./BackButton";
import MessageBubble from "./MessageBubble";
import MessageComposer from "./MessageComposer";

const GROUP_GAP = 5 * 60 * 1000;

// messages one person sends within minutes of each other are drawn together
const belongTogether = (a?: PendingMessage, b?: PendingMessage) =>
    !!a &&
    !!b &&
    a.senderId === b.senderId &&
    dayLabel(a.createdAt) === dayLabel(b.createdAt) &&
    Math.abs(+new Date(b.createdAt) - +new Date(a.createdAt)) < GROUP_GAP;

export interface ChatWindowProps {
    chatId: string; // empty until the first message creates the chat
    personId: string; // empty for groups
    members?: Person[]; // of a group, without you
    messages: PendingMessage[];
    name: string;
    detail: string;
}

export default function ChatWindow({
    chatId,
    personId,
    members,
    messages,
    name,
    detail,
}: ChatWindowProps) {
    const { me, names } = useSelector((state: RootState) => state.dashboard);
    const openChat = useOpenChat();
    const { send, resend } = useSendMessage(chatId);
    const endRef = useRef<HTMLDivElement>(null);
    const isFirstScroll = useRef(true);

    // open at the newest message, then follow new ones smoothly
    useEffect(() => {
        endRef.current?.scrollIntoView({
            behavior: isFirstScroll.current ? "instant" : "smooth",
        });
        isFirstScroll.current = false;
    }, [messages.length]);

    return (
        <>
            <header className="flex shrink-0 items-center gap-3 px-3 pt-3.5 pb-1.5 md:px-5">
                <BackButton onClick={() => openChat({})} />
                <Avatar id={personId || chatId} name={name} />
                <div className="min-w-0">
                    <h1 className="truncate leading-tight font-semibold">
                        {name}
                    </h1>
                    {formatAddress(detail) !== name && (
                        <p className="text-soft truncate text-sm">
                            {formatAddress(detail)}
                        </p>
                    )}
                </div>
            </header>

            <div className="flex-1 overflow-y-auto">
                {messages.length === 0 && (
                    <div className="text-soft flex h-full items-center justify-center px-6 text-center">
                        <p>Say hello to {name}</p>
                    </div>
                )}
                <ol className="mx-auto flex min-h-full max-w-185 flex-col justify-end px-4 py-4 empty:hidden md:px-5">
                    {messages.map((message, i) => {
                        const day = dayLabel(message.createdAt);
                        const previous = messages[i - 1];
                        const isNewDay =
                            !previous || dayLabel(previous.createdAt) !== day;
                        const isMine = message.senderId === me?.id;
                        const sender = members?.find(
                            ({ id }) => id === message.senderId
                        );
                        const isFirst = !belongTogether(previous, message);
                        return (
                            <MessageBubble
                                key={message.id}
                                message={message}
                                isMine={isMine}
                                isFirst={isFirst}
                                isLast={
                                    !belongTogether(message, messages[i + 1])
                                }
                                day={isNewDay ? day : undefined}
                                // in a group, say who is talking
                                senderName={
                                    sender && isFirst
                                        ? nameOf(sender, names)
                                        : undefined
                                }
                                onResend={() =>
                                    resend(message.id, message.content)
                                }
                            />
                        );
                    })}
                </ol>
                <div ref={endRef} />
            </div>

            <MessageComposer
                chatId={chatId}
                personId={personId}
                name={name}
                onSend={send}
            />
        </>
    );
}
