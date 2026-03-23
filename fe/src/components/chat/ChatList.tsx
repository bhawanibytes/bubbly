import type { ReactNode } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import ChatTile from "./ChatTile";
import { formatNumber, nameOf, phoneNumberOf } from "@/lib/people";

interface ChatListProps {
    query: string;
    fallback: ReactNode; // shown when nothing matches the search
}

export default function ChatList({ query, fallback }: ChatListProps) {
    const { contacts, userNumber } = useSelector(
        (state: RootState) => state.dashboard
    );
    const chatList = useSelector((state: RootState) => state.chat.chatList);

    const text = query.trim().toLowerCase();
    const digits = /^[+\d\s()-]+$/.test(text) ? text.replace(/\D/g, "") : "";
    const matches = (name: string, phoneNumber: string) =>
        name.toLowerCase().includes(text) ||
        (digits !== "" && phoneNumber.includes(digits));

    const chats = chatList
        .map((chat) => {
            const phoneNumber = phoneNumberOf(chat);
            const name = chat.groupName ?? nameOf(phoneNumber, contacts);
            return { chat, phoneNumber, name };
        })
        .filter(({ name, phoneNumber }) => matches(name, phoneNumber));

    // contacts you haven't talked to yet, listed below the chats
    const numbersInChats = new Set(chatList.map(phoneNumberOf));
    const newContacts = Object.entries(contacts ?? {}).filter(
        ([phoneNumber, name]) =>
            !numbersInChats.has(phoneNumber) &&
            phoneNumber !== userNumber &&
            matches(name, phoneNumber)
    );

    if (text && !chats.length && !newContacts.length) return fallback;

    return (
        <>
            {chats.map(({ chat, phoneNumber, name }) => {
                const last = chat.allMessagesOfThisChat.at(-1);
                const isMine =
                    last?.senderOfThisMessage.phoneNumber === userNumber;
                return (
                    <ChatTile
                        key={chat.id}
                        chatId={chat.id}
                        phoneNumber={phoneNumber}
                        name={name}
                        detail={
                            last
                                ? `${isMine ? "You: " : ""}${last.content}`
                                : "No messages yet"
                        }
                        date={last?.createdAt}
                    />
                );
            })}
            {newContacts.length > 0 && (
                <h2 className="text-soft px-2.5 pt-4 pb-1 text-sm font-medium">
                    Contacts
                </h2>
            )}
            {newContacts.map(([phoneNumber, name]) => (
                <ChatTile
                    key={phoneNumber}
                    phoneNumber={phoneNumber}
                    name={name}
                    detail={formatNumber(phoneNumber)}
                />
            ))}
        </>
    );
}
