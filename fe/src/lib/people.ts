import type { CSSProperties } from "react";
import type { Chat } from "@shared/types/socket.type";
import { isTrialNumber } from "@shared/types/trial";

const HUES = [205, 28, 150, 330, 265, 50];

// the same person always gets the same colour
export function personStyle(key: string): CSSProperties {
    let hash = 0x811c9dc5; // FNV-1a, spreads similar phone numbers well
    for (const char of key) {
        hash = Math.imul(hash ^ char.charCodeAt(0), 0x01000193);
    }
    hash = (hash ^ (hash >>> 15)) >>> 0;
    return { "--hue": HUES[hash % HUES.length] } as CSSProperties;
}

// +919000000001 -> +91 90000 00001, and sample people show what they are
export const formatNumber = (number: string) =>
    isTrialNumber(number)
        ? "Replies automatically"
        : number.replace(/^\+91(\d{5})(\d{5})$/, "+91 $1 $2");

export function initials(name: string) {
    const words = name.match(/\p{L}+/gu);
    if (!words) return name.replace(/\D/g, "").slice(-2); // only a number
    return words
        .slice(0, 2)
        .map((word) => word[0].toUpperCase())
        .join("");
}

// the other person in a one-to-one chat
export const phoneNumberOf = (chat: Chat) =>
    chat.isGroup
        ? ""
        : (chat.membersOfThisChat[0]?.userToWhichThisMembershipBelongTo
              .phoneNumber ?? "");

export const nameOf = (
    phoneNumber: string,
    contacts: Record<string, string> | null
) => contacts?.[phoneNumber] ?? formatNumber(phoneNumber);

// what was typed in the search box, as a full number if it is one
export function toPhoneNumber(text: string) {
    const compact = text.replace(/[\s()-]/g, "");
    const match = compact.match(/^(?:\+?91)?([6-9]\d{9})$/);
    return match ? `+91${match[1]}` : null;
}
