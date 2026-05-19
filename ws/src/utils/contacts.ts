import { and, eq, ne, or, sql } from "drizzle-orm"
import { db } from "@db/db"
import { contacts } from "@db/schema/contacts"
import { users } from "@db/schema/users"
import type { ImportedContact } from "@shared/types/body/contact.type"
import type { Contact } from "@shared/types/response/contact.type"
import { hideEmail } from "@utils/hideEmail"

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/** Replaces what the user imported from the same source before. */
export async function saveContacts(
    tx: Transaction,
    userId: string,
    source: "google" | "file",
    imported: ImportedContact[],
) {
    await tx
        .delete(contacts)
        .where(and(eq(contacts.userId, userId), eq(contacts.source, source)))
    // Postgres allows 65,535 values in one query
    for (let i = 0; i < imported.length; i += 5000) {
        await tx.insert(contacts).values(
            imported.slice(i, i + 5000).map(({ name, emails, numbers }) => ({
                userId,
                source,
                name,
                emails: [...new Set(emails)],
                numbers: [...new Set(numbers)],
            })),
        )
    }
}

/** The user's contacts, with the account of everyone who is on Bubbly now. */
export async function getContacts(userId: string): Promise<Contact[]> {
    const mine = db
        .select({ all: sql`unnest(${contacts.emails})` })
        .from(contacts)
        .where(eq(contacts.userId, userId))
    const myNumbers = db
        .select({ all: sql`unnest(${contacts.numbers})` })
        .from(contacts)
        .where(eq(contacts.userId, userId))
    const [rows, accounts] = await Promise.all([
        db
            .select({
                name: contacts.name,
                emails: contacts.emails,
                numbers: contacts.numbers,
            })
            .from(contacts)
            .where(eq(contacts.userId, userId)),
        db
            .select({
                id: users.id,
                name: users.name,
                email: users.email,
                phoneNumber: users.phoneNumber,
            })
            .from(users)
            .where(
                and(
                    eq(users.isVerified, true),
                    ne(users.id, userId),
                    or(
                        sql`${users.email} in ${mine}`,
                        sql`${users.phoneNumber} in ${myNumbers}`,
                    ),
                ),
            ),
    ])

    // the same person can come from Google and from a file
    const people: ImportedContact[] = []
    const byAddress = new Map<string, ImportedContact>()
    for (const { name, emails, numbers } of rows) {
        const addresses = [...emails, ...numbers]
        const known = addresses.map((a) => byAddress.get(a)).find(Boolean)
        const person = known ?? { name, emails: [], numbers: [] }
        if (!known) people.push(person)
        person.emails = [...new Set([...person.emails, ...emails])]
        person.numbers = [...new Set([...person.numbers, ...numbers])]
        for (const address of addresses) byAddress.set(address, person)
    }

    const byEmail = new Map(accounts.map((user) => [user.email, user]))
    const byNumber = new Map<string, typeof accounts>()
    for (const user of accounts) {
        if (!user.phoneNumber) continue
        const same = byNumber.get(user.phoneNumber) ?? []
        byNumber.set(user.phoneNumber, [...same, user])
    }

    const findAccount = ({ emails, numbers }: ImportedContact) => {
        for (const email of emails) {
            const user = byEmail.get(email)
            if (user) {
                const { id, name } = user
                return { id, name, email, foundBy: "email" as const }
            }
        }
        // with several accounts on one number, nobody can say who is the right one
        const matches = numbers.flatMap((number) => byNumber.get(number) ?? [])
        const ids = new Set(matches.map(({ id }) => id))
        if (ids.size !== 1) return null
        const [{ id, name, email }] = matches
        return {
            id,
            name,
            email: hideEmail(email),
            foundBy: "number" as const,
        }
    }

    return people.map((person) => ({ ...person, account: findAccount(person) }))
}
