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
// every SMS costs money
const SMS_LIMITS: Limit[] = [
    [3, HOUR],
    [5, DAY],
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

const keyOf = (name: string, seconds: number) => `limit:${name}:${seconds}`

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
export async function limitPin(number: string) {
    const wait = await countTry(`pin:${number}`, PIN_LIMITS)
    return wait ? refuseFor(wait) : null
}
export const pinWasRight = (number: string) =>
    forget(`pin:${number}`, PIN_LIMITS)

/** Call before comparing a one-time code. */
export async function limitCode(purpose: string, number: string) {
    const wait = await countTry(`code:${purpose}:${number}`, CODE_LIMITS)
    return wait ? refuseFor(wait) : null
}

/** Call before sending a one-time code by SMS. */
export async function limitSms(purpose: string, number: string) {
    const wait = await countTry(`sms:${number}`, SMS_LIMITS)
    if (wait) return refuseFor(wait)
    // whatever numbers a script comes up with, a day has a fixed maximum price
    if (await countTry("sms", [[env.SMS_PER_DAY, DAY]])) {
        return refuse("Bubbly can’t send more codes today. Try again tomorrow.")
    }
    // a new code gets new tries
    await forget(`code:${purpose}:${number}`, CODE_LIMITS)
    return null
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
