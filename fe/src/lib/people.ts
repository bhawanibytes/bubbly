import type { CSSProperties } from "react";
import type { Contact } from "@shared/types/response/contact.type";
import type { Person } from "@shared/types/response/user.type";
import type { Chat } from "@shared/types/socket.type";
import { toFullNumber } from "@shared/phone";
import { isTrialEmail } from "@shared/types/trial";

const HUES = [205, 28, 150, 330, 265, 50];

// the same person always gets the same colour
export function personStyle(key: string): CSSProperties {
    let hash = 0x811c9dc5; // FNV-1a, spreads similar keys well
    for (const char of key) {
        hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
    }
    hash = (hash ^ (hash >>> 15)) >>> 0;
    return { "--hue": HUES[hash % HUES.length] } as CSSProperties;
}

// +919000000001 -> +91 90000 00001, and sample people show what they are
export const formatAddress = (address: string) =>
    isTrialEmail(address)
        ? "Replies automatically"
        : address.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");

export function initials(name: string) {
    const words = name.match(/\p{L}+/gu);
    if (!words) return name.replace(/\D/g, "").slice(-2); // only a number
    return words
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");
}

/** The name in your contacts, or the one they chose. */
export const nameOf = (person: Person, names: Record<string, string>) =>
    names[person.id] ?? person.name;

/** The other person in a one-to-one chat. */
export const personIn = (chat: Chat) =>
    chat.isGroup
        ? undefined
        : chat.membersOfThisChat[0]?.userToWhichThisMembershipBelongTo;

/** Someone you open without having a chat yet. */
export interface OpenPerson {
    key: string; // decides the colour
    id: string; // empty when they aren't on Bubbly
    name: string;
    detail: string;
    address: string; // where to send an invite
}

export const openPerson = (person: Person): OpenPerson => ({
    key: person.id,
    id: person.id,
    name: person.name,
    detail: person.email,
    address: person.email,
});

export function openContact(contact: Contact): OpenPerson {
    const { name, account, emails, numbers } = contact;
    const address = emails[0] ?? numbers[0];
    return account
        ? { ...openPerson(account), name }
        : { key: address, id: "", name, detail: address, address };
}

// what was typed in the search box, if it is a full email address or number
export function toAddress(text: string) {
    const trimmed = text.trim().toLowerCase();
    if (/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/.test(trimmed)) return trimmed;
    return toFullNumber(trimmed);
}
