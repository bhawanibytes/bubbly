/**
 * Trial visitors and the sample people they chat with have made-up addresses. Nothing
 * can be sent to .invalid, so these can't belong to anyone, and the schemas for signing
 * up and logging in refuse them.
 */
export const isTrialEmail = (email: string) => email.endsWith(".invalid");
