import type { ImportedContact } from "@shared/types/body/contact.type"
import { emailAddress } from "@shared/types/body/auth.type"
import { toFullNumber } from "@shared/phone"
import { peopleApiEndpoint } from "./googleApiClient"

export interface ListConnectionParam {
    access_token: string
    refresh_token: string
    userId: string
}

const present = <T>(value: T | null | undefined): value is T => value != null

/** Everyone in the user's Google contacts with an email address or a number. Throws when Google can't be read. */
export async function listConnection({
    access_token,
    refresh_token,
    userId,
}: ListConnectionParam) {
    const people = peopleApiEndpoint(access_token, refresh_token, userId)
    const found: ImportedContact[] = []
    let pageToken: string | undefined

    do {
        const { data } = await people.people.connections.list({
            resourceName: "people/me",
            personFields: "names,phoneNumbers,emailAddresses",
            pageSize: 1000, // the most Google allows
            pageToken,
        })

        for (const person of data.connections ?? []) {
            const numbers = (person.phoneNumbers ?? [])
                .map(({ canonicalForm, value }) =>
                    toFullNumber(canonicalForm ?? value ?? ""),
                )
                .filter(present)
            const emails = (person.emailAddresses ?? [])
                .map(({ value }) => emailAddress.safeParse(value).data)
                .filter(present)
            // people without a name are often only an address
            const name = person.names?.[0]?.displayName ?? emails[0]
            if (!name || !(numbers.length || emails.length)) continue
            found.push({ name: name.slice(0, 255), emails, numbers })
        }
        pageToken = data.nextPageToken ?? undefined
    } while (pageToken)

    return found
}
