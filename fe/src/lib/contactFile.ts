import {
    MAX_CONTACTS,
    type ImportedContact,
} from "@shared/types/body/contact.type";
import { emailAddress } from "@shared/types/body/auth.type";
import { toFullNumber } from "@shared/phone";

const MAX_ADDRESSES = 20;

function toContact(name: string, emails: string[], numbers: string[]) {
    const contact: ImportedContact = {
        name: name.trim().slice(0, 255),
        emails: emails
            .map((email) => emailAddress.safeParse(email).data)
            .filter((email) => email !== undefined)
            .slice(0, MAX_ADDRESSES),
        numbers: numbers
            .map(toFullNumber)
            .filter((number) => number !== null)
            .slice(0, MAX_ADDRESSES),
    };
    // some entries are only an address
    contact.name ||= contact.emails[0] ?? contact.numbers[0] ?? "";
    return contact;
}

// older phones write names as =E0=A4=AE
function decodeQuotedPrintable(text: string) {
    const bytes = text.replace(/=([0-9A-F]{2})/gi, (_, hex) =>
        String.fromCharCode(parseInt(hex, 16))
    );
    return /[^\0-\xff]/.test(bytes)
        ? text
        : new TextDecoder().decode(
              Uint8Array.from(bytes, (char) => char.charCodeAt(0))
          );
}

const unescape = (text: string) =>
    text.replace(/\\n/gi, " ").replace(/\\([,;\\:])/g, "$1");

/** vCard, what iPhone, Android and Google export as .vcf */
function readVcard(text: string) {
    const contacts: ImportedContact[] = [];
    // a long line continues on the next one, which starts with a space
    const lines = text.replace(/\r?\n[ \t]/g, "").split(/\r?\n/);

    let name = "";
    let parts = "";
    let emails: string[] = [];
    let numbers: string[] = [];
    for (let i = 0; i < lines.length; i++) {
        let line = lines[i];
        // or, in this older format, ends with =
        if (/^[^:]*QUOTED-PRINTABLE/i.test(line)) {
            while (line.endsWith("=") && i + 1 < lines.length) {
                line = line.slice(0, -1) + lines[++i];
            }
        }
        const colon = line.indexOf(":");
        if (colon < 0) continue;
        const [property, ...options] = line.slice(0, colon).split(";");
        // Apple puts a group in front: item1.TEL
        const key = property.split(".").at(-1)!.toUpperCase();
        const raw = line.slice(colon + 1);
        const value = /QUOTED-PRINTABLE/i.test(options.join())
            ? decodeQuotedPrintable(raw)
            : raw;

        if (key === "BEGIN") {
            name = parts = "";
            emails = [];
            numbers = [];
        } else if (key === "FN") name = unescape(value);
        else if (key === "N") {
            // family;given;middle
            const [family = "", given = ""] = value.split(/(?<!\\);/);
            parts = unescape(`${given} ${family}`);
        } else if (key === "EMAIL") emails.push(unescape(value));
        else if (key === "TEL") numbers.push(unescape(value));
        else if (key === "END") {
            contacts.push(toContact(name.trim() || parts, emails, numbers));
        }
    }
    return contacts;
}

function readRows(text: string) {
    const firstLine = text.slice(0, text.indexOf("\n"));
    // Excel writes ; in countries that use a decimal comma
    const separator = [",", ";", "\t"].reduce((best, candidate) =>
        firstLine.split(candidate).length > firstLine.split(best).length
            ? candidate
            : best
    );
    const rows: string[][] = [[""]];
    let isQuoted = false;
    for (let i = 0; i < text.length; i++) {
        const char = text[i];
        const row = rows[rows.length - 1];
        if (isQuoted) {
            if (char !== '"') row[row.length - 1] += char;
            else if (text[i + 1] === '"') row[row.length - 1] += text[i++];
            else isQuoted = false;
        } else if (char === '"') isQuoted = true;
        else if (char === separator) row.push("");
        else if (char === "\n") rows.push([""]);
        else if (char !== "\r") row[row.length - 1] += char;
    }
    return rows;
}

/** A table with a header line, what Google and Outlook export as .csv */
function readCsv(text: string) {
    const [header, ...rows] = readRows(text);
    const columns = (matches: RegExp) =>
        header.flatMap((title, i) =>
            matches.test(title.trim()) && !/type|label|display/i.test(title)
                ? [i]
                : []
        );
    const full = columns(/^(full |display )?name$/i);
    const names = full.length
        ? full
        : [
              ...columns(/^(first|given) name$/i),
              ...columns(/^(last|family) name$/i),
          ];
    const emails = columns(/e-?mail/i);
    const numbers = columns(/phone|mobile|^tel/i);
    if (!emails.length && !numbers.length) return [];

    return rows.map((row) => {
        // Google puts several values in one field: a ::: b
        const pick = (from: number[]) =>
            from.flatMap((i) => row[i]?.split(":::") ?? []);
        return toContact(
            names.map((i) => row[i] ?? "").join(" "),
            pick(emails),
            pick(numbers)
        );
    });
}

/** Everyone in an exported contact file who has an email address or a number. */
export function readContactFile(text: string) {
    const clean = text.replace(/^\ufeff/, "");
    const contacts = /^\s*BEGIN:VCARD/i.test(clean)
        ? readVcard(clean)
        : readCsv(clean);
    return contacts
        .filter(({ emails, numbers }) => emails.length || numbers.length)
        .slice(0, MAX_CONTACTS);
}
