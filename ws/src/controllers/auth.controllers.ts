import { createHash, randomBytes } from "crypto"
import { db } from "@db/db"
import bcrypt from "bcryptjs"
import { eq } from "drizzle-orm"
import { users } from "@schema/users"
import cache from "@configs/cache.config"
import generateOtp from "@utils/generateOtp"
import {
    clearAuthCookies,
    createAuthCookies,
    readLogin,
} from "@utils/authCookies"
import { limitCode, limitEmails, limitPin, pinWasRight } from "@utils/rateLimit"
import { createSocketTicket } from "@utils/socketTicket"
import { deleteTrial } from "@utils/trial"
import { sendCode, sendLoginLink } from "@configs/email.config"
import { UWSReq, UWSRes } from "@/types/type.uws"
import Response from "@shared/types/response.type"
import { env } from "@configs/env.config"
import {
    SignupSchema,
    VerifySignupSchema,
    LoginSchema,
    ForgetPinSchema,
    VerifyForgetPinSchema,
    SetPinSchema,
    LoginLinkSchema,
    UseLoginLinkSchema,
    SignupBody,
    VerifySignupBody,
    LoginBody,
    ForgetPinBody,
    VerifyForgetPinBody,
    SetPinBody,
    LoginLinkBody,
    UseLoginLinkBody,
} from "@shared/types/body/auth.type"
import logger from "@/configs/logger.config"

// one-time codes stop working after 10 minutes
const CODE_EXPIRY = { expiration: { type: "EX", value: 600 } } as const

// a sign-up that waits for its code
interface PendingSignup {
    fullname: string
    hashedPin: string
    otp: string
    token: string
}

/** Returns the answer for the browser when an email could not be sent. */
async function tryToSend(send: () => Promise<void>): Promise<Response | null> {
    try {
        await send()
        return null
    } catch (error) {
        logger.error(`An email was not sent: ${error}`)
        return {
            success: false,
            status: "503 Service Unavailable",
            message:
                "We couldn’t send an email to this address. Use “Continue with Google” instead.",
        }
    }
}

// the cache holds only a hash, so reading it isn't enough to log in
const loginLinkKey = (token: string) =>
    `bubbly:loginLink:${createHash("sha256").update(token).digest("hex")}`

//  refreshToken (issue new JWTs securely)

// signups and send otp for verify signup
export async function signup(
    res: UWSRes,
    req: UWSReq,
    body: SignupBody,
): Promise<Response> {
    const validated = SignupSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { fullname, email, pin } = validated.data

    try {
        // check if user already exists and verified then returns
        const [userExists] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))
        if (userExists?.isVerified) {
            return {
                success: false,
                status: "409 Conflict",
                message: "User already exists",
            }
        }
        const refused = await limitEmails("signup", email)
        if (refused) return refused
        // the account is only saved once the address is confirmed, so until then
        // the sign-up waits in the cache together with its code
        const otp = generateOtp()
        const token = randomBytes(32).toString("hex")
        const hashedPin = await bcrypt.hash(pin, env.SALT_ROUNDS)
        const pending: PendingSignup = { fullname, hashedPin, otp, token }
        await cache.set(
            `bubbly:signup:${email}`,
            JSON.stringify(pending),
            CODE_EXPIRY,
        )
        const failed = await tryToSend(() => sendCode(email, otp))
        if (failed) return failed
        // only this browser gets the token, and it is needed to confirm
        return {
            success: true,
            status: "201 Created",
            message: "You signed up.",
            data: {
                fullname,
                email,
                token,
            },
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// verify signup by email and otp
export async function verifySignup(
    res: UWSRes,
    req: UWSReq,
    body: VerifySignupBody,
): Promise<Response> {
    const validated = VerifySignupSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { email, otp, token } = validated.data

    try {
        const cached = await cache.get(`bubbly:signup:${email}`)
        const pending: PendingSignup | null = cached && JSON.parse(cached)
        // return if the code expired, or someone signed up with this address later
        if (pending?.token !== token) {
            return {
                success: false,
                status: "404 Not Found",
                message: "Otp is expired.",
            }
        }
        const refused = await limitCode("signup", email)
        if (refused) return refused
        // return if otp don't match
        if (pending.otp !== otp) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Wrong otp",
            }
        }
        await cache.del(`bubbly:signup:${email}`)
        // the address is confirmed, so save the account
        const account = {
            name: pending.fullname,
            pin: pending.hashedPin,
            isVerified: true,
        }
        const [user] = await db
            .insert(users)
            .values({ email, ...account })
            .onConflictDoUpdate({
                target: users.email,
                set: account,
                setWhere: eq(users.isVerified, false),
            })
            .returning()
        if (!user) {
            return {
                success: false,
                status: "409 Conflict",
                message: "User already exists",
            }
        }

        // return success
        return {
            success: true,
            status: "202 Accepted",
            message: "Otp matched.",
            headers: {
                "Set-Cookie": createAuthCookies({ id: user.id }),
            },
            data: {
                email: user.email,
            },
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// login through email and pin
export async function login(
    res: UWSRes,
    req: UWSReq,
    body: LoginBody,
): Promise<Response> {
    const validated = LoginSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { email, pin } = validated.data

    try {
        const refused = await limitPin(email)
        if (refused) return refused
        // retrieve details from db
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))

        //return if user don't exists or is not verified
        if (!user?.isVerified) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Invalid credentials",
            }
        }

        //match pin with hashed pin
        const pinMatch = await bcrypt.compare(pin, user?.pin)

        // error if pin not matched else return token
        if (!pinMatch) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Invalid credentials",
                error: {
                    code: "INVALID_CREDENTIALS",
                    details:
                        "The username or password you entered is incorrect.",
                },
            }
        } else {
            await pinWasRight(email)
            return {
                success: true,
                status: "200 OK",
                message: "Logged in successfully",
                headers: {
                    "Set-Cookie": createAuthCookies({ id: user.id }),
                },
                data: {
                    email: user.email,
                },
            }
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// send a link that logs in without a pin
export async function requestLoginLink(
    res: UWSRes,
    req: UWSReq,
    body: LoginLinkBody,
): Promise<Response> {
    const validated = LoginLinkSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { email } = validated.data

    const [user] = await db
        .select({ isVerified: users.isVerified })
        .from(users)
        .where(eq(users.email, email))
    if (!user?.isVerified) {
        return {
            success: false,
            status: "401 Unauthorized",
            message: "Invalid credentials",
        }
    }
    const refused = await limitEmails("loginLink", email)
    if (refused) return refused

    const token = randomBytes(32).toString("hex")
    await cache.set(loginLinkKey(token), email, CODE_EXPIRY)
    // the part after # is never sent to a server, so it's in no log
    const url = `${env.FRONTEND_URL}/login-link#${token}`
    const failed = await tryToSend(() => sendLoginLink(email, url))
    if (failed) return failed
    return {
        success: true,
        status: "202 Accepted",
        message: "The link is sent to your email address.",
    }
}

// log in with the link from the email
export async function useLoginLink(
    res: UWSRes,
    req: UWSReq,
    body: UseLoginLinkBody,
): Promise<Response> {
    const validated = UseLoginLinkSchema.safeParse(body)
    // reading and deleting is one step, so a link works once
    const email = validated.success
        ? await cache.getDel(loginLinkKey(validated.data.token))
        : null
    const [user] = email
        ? await db
              .select({ id: users.id })
              .from(users)
              .where(eq(users.email, email))
        : []
    if (!user) {
        return {
            success: false,
            status: "401 Unauthorized",
            message: "This link has expired or was already used",
        }
    }
    return {
        success: true,
        status: "200 OK",
        message: "Logged in successfully",
        headers: { "Set-Cookie": createAuthCookies({ id: user.id }) },
    }
}

// sent otp to reset pin
export async function forgetPin(
    res: UWSRes,
    req: UWSReq,
    body: ForgetPinBody,
): Promise<Response> {
    try {
        const validated = ForgetPinSchema.safeParse(body)
        if (!validated.success) {
            return {
                success: false,
                status: "400 Bad Request",
                message: "Validation failed",
                error: validated.error.format(),
            }
        }
        const { email } = validated.data

        // retrieve details from db
        const [userExists] = await db
            .select()
            .from(users)
            .where(eq(users.email, email))

        //return if user don't exists or is not verified
        if (!userExists?.isVerified) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Invalid credentials",
            }
        }
        const refused = await limitEmails("forgetPin", email)
        if (refused) return refused
        // genearate 6 digit otp
        const otp = generateOtp()
        // save otp to cache
        await cache.set(`bubbly:forgetPin:${email}`, otp, CODE_EXPIRY)
        const failed = await tryToSend(() => sendCode(email, otp))
        if (failed) return failed
        // in end return the response once otp is sent
        return {
            success: true,
            status: "202 Accepted",
            message: "Otp is sent to your email address.",
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// verify otp before reset pin
export async function verifyForgetPin(
    res: UWSRes,
    req: UWSReq,
    body: VerifyForgetPinBody,
): Promise<Response> {
    const validated = VerifyForgetPinSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { email, userOtp } = validated.data

    try {
        const refused = await limitCode("forgetPin", email)
        if (refused) return refused
        // return if otp didn't match and cache is not available
        const cachedOtp = await cache.get(`bubbly:forgetPin:${email}`)
        if (cachedOtp !== userOtp) {
            return {
                success: false,
                status: "403 Forbidden",
                message: "Wrong Otp",
            }
        }
        // only the browser that entered the code gets the token to set a PIN
        const token = randomBytes(32).toString("hex")
        await cache.set(`bubbly:setPinToken:${email}`, token, CODE_EXPIRY)
        await cache.del(`bubbly:forgetPin:${email}`)
        // in end return the response once token is cached
        return {
            success: true,
            status: "202 Accepted",
            message: "Otp matched.",
            data: { token },
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// reset pin
export async function setPin(
    res: UWSRes,
    req: UWSReq,
    body: SetPinBody,
): Promise<Response> {
    const validated = SetPinSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { email, userPin, token } = validated.data

    try {
        const cacheToken = await cache.get(`bubbly:setPinToken:${email}`)
        if (cacheToken !== token) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Token is expired",
            }
        }
        // Delete the token so it can't be reused
        await cache.del(`bubbly:setPinToken:${email}`)
        // update pin after hashing it
        const hashedPin = await bcrypt.hash(userPin, env.SALT_ROUNDS)
        const [user] = await db
            .update(users)
            .set({ pin: hashedPin })
            .where(eq(users.email, email))
            .returning({ id: users.id })
        // wrong tries with the old PIN don't count any more
        await pinWasRight(email)
        // the code proved who it is, so a new PIN also logs in
        return {
            success: true,
            status: "202 Accepted",
            message: "Pin is reset",
            headers: {
                "Set-Cookie": createAuthCookies({ id: user.id }),
            },
        }
    } catch (error) {
        logger.error(error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// removes the login cookies from the browser, and a trial with everything in it
export async function logout(res: UWSRes, req: UWSReq): Promise<Response> {
    let trialId = ""
    try {
        const { id, trial } = readLogin(req)
        if (trial) trialId = id
    } catch {
        // already logged out
    }
    if (trialId) await deleteTrial(trialId)
    return {
        success: true,
        status: "200 OK",
        message: "Logged out",
        headers: { "Set-Cookie": clearAuthCookies() },
    }
}

// lets a signed-in browser open the socket, see socketTicket.ts
export async function socketTicket(res: UWSRes): Promise<Response> {
    return {
        success: true,
        status: "200 OK",
        message: "Ticket created",
        data: { ticket: createSocketTicket(res.user.id) },
    }
}
