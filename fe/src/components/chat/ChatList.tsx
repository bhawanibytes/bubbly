import { useMemo, type ReactNode } from "react";
import { useSelector } from "react-redux";
import { RootState } from "@/redux/store";
import ChatTile from "./ChatTile";
import {
    formatAddress,
    nameOf,
    openContact,
    personIn,
    type OpenPerson,
} from "@/lib/people";

interface ChatListProps {
    query: string;
    fallback: ReactNode; // shown when nothing matches the search
}

interface Entry {
    person: OpenPerson;
    addresses: string[];
}

const Contacts = ({ title, entries }: { title: string; entries: Entry[] }) =>
    entries.length > 0 && (
        <>
            <h2 className="text-soft px-2.5 pt-4 pb-1 text-sm font-medium">
                {title}
            </h2>
            {entries.map(({ person }) => (
                <ChatTile
                    key={person.key}
                    person={person}
                    name={person.name}
                    detail={formatAddress(person.detail)}
                />
            ))}
        </>
    );

export default function ChatList({ query, fallback }: ChatListProps) {
    const { contacts, me, names } = useSelector(
        (state: RootState) => state.dashboard
    );
    const chatList = useSelector((state: RootState) => state.chat.chatList);

    // stays the same while you type, so only the matching tiles change
    const entries = useMemo(
        () =>
            contacts
                .map((contact) => ({
                    person: openContact(contact),
                    addresses: [...contact.emails, ...contact.numbers],
                }))
                .sort((a, b) => a.person.name.localeCompare(b.person.name)),
        [contacts]
    );
    const addressesOf = useMemo(
        () => new Map(entries.map((e) => [e.person.id, e.addresses])),
        [entries]
    );

    const text = query.trim().toLowerCase();
    const digits = /^[+\d\s()-]+$/.test(text)
        ? text.replace(/\D/g, "").replace(/^0+/, "")
        : "";
    const matches = (name: string, addresses: string[]) =>
        name.toLowerCase().includes(text) ||
        addresses.some(
            (address) =>
                address.includes(text) ||
                (digits !== "" &&
                    !address.includes("@") &&
                    address.includes(digits))
        );

    const chats = chatList
        .map((chat) => {
            const person = personIn(chat);
            const name =
                chat.groupName ?? (person ? nameOf(person, names) : "");
            return { chat, person, name };
        })
        .filter(({ person, name }) =>
            matches(
                name,
                person
                    ? [person.email, ...(addressesOf.get(person.id) ?? [])]
                    : []
            )
        );

    // contacts you haven't talked to yet, listed below the chats
    const inChats = new Set(chatList.map((chat) => personIn(chat)?.id));
    const others = entries.filter(
        ({ person, addresses }) =>
            !(person.id && inChats.has(person.id)) &&
            !addresses.includes(me?.email ?? "") &&
            matches(person.name, addresses)
    );

    if (text && !chats.length && !others.length) return fallback;

    return (
        <>
            {chats.map(({ chat, person, name }) => {
                const last = chat.allMessagesOfThisChat.at(-1);
                return (
                    <ChatTile
                        key={chat.id}
                        chatId={chat.id}
                        personId={person?.id}
                        name={name}
                        detail={
                            last
                                ? `${last.senderId === me?.id ? "You: " : ""}${last.content}`
                                : "No messages yet"
                        }
                        date={last?.createdAt}
                    />
                );
            })}
            <Contacts
                title="Contacts"
                entries={others.filter(({ person }) => person.id)}
            />
            <Contacts
                title="Not on Bubbly yet"
                entries={others.filter(({ person }) => !person.id)}
            />
        </>
    );
}
