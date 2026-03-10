import { peopleApiEndpoint } from "./googleApiClient"

export interface ListConnectionParam {
    access_token: string
    refresh_token: string
    userId: string
}

// Google adds the country code only when it knows the country. Without one, a
// 10-digit mobile number is Indian: 098765 43210 -> +919876543210
function toFullNumber(number: string) {
    const compact = number.replace(/[^\d+]/g, "")
    const match = compact.match(/^(?:\+?91|0)?([6-9]\d{9})$/)
    return match ? `+91${match[1]}` : null
}

/** Every phone number in the user's Google contacts, with its name. Throws when Google can't be read. */
export async function listConnection({
    access_token,
    refresh_token,
    userId,
}: ListConnectionParam) {
    const people = peopleApiEndpoint(access_token, refresh_token, userId)
    const contactRecord: Record<string, string> = {}
    let pageToken: string | undefined

    do {
        const { data } = await people.people.connections.list({
            resourceName: "people/me",
            personFields: "names,phoneNumbers",
            pageSize: 1000, // the most Google allows
            pageToken,
        })

        for (const person of data.connections ?? []) {
            const name = person.names?.[0]?.displayName
            if (!name) continue
            for (const { canonicalForm, value } of person.phoneNumbers ?? []) {
                const number = canonicalForm ?? toFullNumber(value ?? "")
                if (number) contactRecord[number] = name.slice(0, 255)
            }
        }
        pageToken = data.nextPageToken ?? undefined
    } while (pageToken)

    return contactRecord
}
