/**
 * Trial visitors and the sample people they chat with have made-up numbers. No
 * country code starts with 0, so these can't belong to anyone, and the schemas for
 * signing up and logging in refuse them.
 */
export const isTrialNumber = (number: string) => number.startsWith("+0");
