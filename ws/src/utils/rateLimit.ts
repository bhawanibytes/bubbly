import cache from "@configs/cache.config"
import { env } from "@configs/env.config"
import Response from "@shared/types/response.type"

const MINUTE = 60
const HOUR = 60 * MINUTE
const DAY = 24 * HOUR

type Limit = [max: number, seconds: number]

// a PIN has only 10,000 combinations
const PIN_LIMITS: Limit[] = [
    [5, 15 * MINUTE],
    [20, DAY],
]
const CODE_LIMITS: Limit[] = [[5, 10 * MINUTE]]
// nobody should get many emails because someone else types their address
const EMAIL_LIMITS: Limit[] = [
    [3, HOUR],
    [5, DAY],
]
// enough to look for friends, too few to find out who owns a list of numbers
const SEARCH_LIMITS: Limit[] = [
    [20, 10 * MINUTE],
    [100, DAY],
]

// anyone can start a trial, so these keep the database from filling up
const TRIAL_LIMITS: Limit[] = [
    [60, HOUR],
    [300, DAY],
]
const TRIAL_MESSAGE_LIMITS: Limit[] = [
    [20, MINUTE],
    [200, DAY],
]

const keyOf = (name: string, seconds: number) =>
    `bubbly:limit:${name}:${seconds}`

/**
 * Counts one try. Returns how many seconds to wait, or 0 when it is allowed.
 * Limits go from short to long: a try refused by the first doesn't count for the next.
 */
async function countTry(name: string, limits: Limit[]) {
    for (const [max, seconds] of limits) {
        const key = keyOf(name, seconds)
        // one step, so many requests at the same moment can't slip through
        const [, count, ttl] = await cache
            .multi()
            .set(key, 0, {
                condition: "NX",
                expiration: { type: "EX", value: seconds },
            })
            .incr(key)
            .ttl(key)
            .exec()
        if (Number(count) > max) return Math.max(Number(ttl), 1)
    }
    return 0
}

const forget = (name: string, limits: Limit[]) =>
    cache.del(limits.map(([, seconds]) => keyOf(name, seconds)))

function waitText(seconds: number) {
    if (seconds > HOUR) return `${Math.ceil(seconds / HOUR)} hours`
    const minutes = Math.ceil(seconds / MINUTE)
    return minutes === 1 ? "1 minute" : `${minutes} minutes`
}

// the frontend shows this message as it is
const refuse = (message: string): Response => ({
    success: false,
    status: "429 Too Many Requests",
    message,
})

const refuseFor = (seconds: number) =>
    refuse(`Too many tries. Wait ${waitText(seconds)}, then try again.`)

/** Call before comparing a PIN. Returns the answer to send when there were too many tries. */
export async function limitPin(email: string) {
    const wait = await countTry(`pin:${email}`, PIN_LIMITS)
    return wait ? refuseFor(wait) : null
}
export const pinWasRight = (email: string) => forget(`pin:${email}`, PIN_LIMITS)

/** Call before comparing a one-time code. */
export async function limitCode(purpose: string, email: string) {
    const wait = await countTry(`code:${purpose}:${email}`, CODE_LIMITS)
    return wait ? refuseFor(wait) : null
}

/** Call before sending a code or a login link by email. */
export async function limitEmails(purpose: string, email: string) {
    const wait = await countTry(`email:${email}`, EMAIL_LIMITS)
    if (wait) return refuseFor(wait)
    // the email service allows a fixed number a day
    if (await countTry("email", [[env.EMAILS_PER_DAY, DAY]])) {
        return refuse(
            "Bubbly can’t send more emails today. Use “Continue with Google”, or try again tomorrow.",
        )
    }
    // a new code gets new tries
    await forget(`code:${purpose}:${email}`, CODE_LIMITS)
    return null
}

/** Call before looking someone up by email address or number. */
export async function limitSearch(userId: string) {
    const wait = await countTry(`search:${userId}`, SEARCH_LIMITS)
    return wait ? refuseFor(wait) : null
}

/** Call before creating a trial account. Counts all visitors together. */
export async function limitTrials() {
    const wait = await countTry("trial", TRIAL_LIMITS)
    return wait
        ? refuse(
              `Too many people are trying Bubbly. Wait ${waitText(wait)}, or create an account.`,
          )
        : null
}

/** Call before saving a message from a trial account. */
export async function limitTrialMessage(userId: string) {
    const wait = await countTry(`trialMessage:${userId}`, TRIAL_MESSAGE_LIMITS)
    return wait ? refuseFor(wait) : null
}
