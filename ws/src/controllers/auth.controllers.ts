import { randomBytes } from "crypto"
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
import { limitCode, limitPin, limitSms, pinWasRight } from "@utils/rateLimit"
import { createSocketTicket } from "@utils/socketTicket"
import { deleteTrial } from "@utils/trial"
import sendOtp from "@configs/message.config"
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
    SignupBody,
    VerifySignupBody,
    LoginBody,
    ForgetPinBody,
    VerifyForgetPinBody,
    SetPinBody,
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
    const { fullname, number, pin } = validated.data

    try {
        // check if user already exists and verified then returns
        const [userExists] = await db
            .select()
            .from(users)
            .where(eq(users.phoneNumber, number))
        if (userExists?.isVerified) {
            return {
                success: false,
                status: "409 Conflict",
                message: "User already exists",
            }
        }
        const refused = await limitSms("signup", number)
        if (refused) return refused
        // the account is only saved once the number is confirmed, so until then
        // the sign-up waits in the cache together with its code
        const otp = generateOtp()
        const token = randomBytes(32).toString("hex")
        const hashedPin = await bcrypt.hash(pin, env.SLAT_ROUNDS)
        const pending: PendingSignup = { fullname, hashedPin, otp, token }
        await cache.set(
            `signup:${number}`,
            JSON.stringify(pending),
            CODE_EXPIRY,
        )
        // send otp by SMS (only printed in development)
        await sendOtp(otp, number)
        // only this browser gets the token, and it is needed to confirm
        return {
            success: true,
            status: "201 Created",
            message: "You signed up.",
            data: {
                fullname,
                number,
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

// verify signup by number and otp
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
    const { number, otp, token } = validated.data

    try {
        const cached = await cache.get(`signup:${number}`)
        const pending: PendingSignup | null = cached && JSON.parse(cached)
        // return if the code expired, or someone signed up with this number later
        if (pending?.token !== token) {
            return {
                success: false,
                status: "404 Not Found",
                message: "Otp is expired.",
            }
        }
        const refused = await limitCode("signup", number)
        if (refused) return refused
        // return if otp don't match
        if (pending.otp !== otp) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Wrong otp",
            }
        }
        await cache.del(`signup:${number}`)
        // the number is confirmed, so save the account
        const account = {
            name: pending.fullname,
            pin: pending.hashedPin,
            isVerified: true,
        }
        const [user] = await db
            .insert(users)
            .values({ phoneNumber: number, ...account })
            .onConflictDoUpdate({
                target: users.phoneNumber,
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
                number: user.phoneNumber,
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

// login through number and pin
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
    const { number, pin } = validated.data

    try {
        const refused = await limitPin(number)
        if (refused) return refused
        // retrieve details from db
        const [user] = await db
            .select()
            .from(users)
            .where(eq(users.phoneNumber, number))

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
            await pinWasRight(number)
            return {
                success: true,
                status: "200 OK",
                message: "Logged in successfully",
                headers: {
                    "Set-Cookie": createAuthCookies({ id: user.id }),
                },
                data: {
                    number: user.phoneNumber,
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
        const { number } = validated.data

        // retrieve details from db
        const [userExists] = await db
            .select()
            .from(users)
            .where(eq(users.phoneNumber, number))

        //return if user don't exists or is not verified
        if (!userExists?.isVerified) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Invalid credentials",
            }
        }
        const refused = await limitSms("forgetPin", number)
        if (refused) return refused
        // genearate 6 digit otp
        const otp = generateOtp()
        // send otp to the number
        await sendOtp(otp, number)
        // save otp to cache
        await cache.set(`forgetPin:${number}`, otp, CODE_EXPIRY)
        // in end return the response once otp is sent
        return {
            success: true,
            status: "202 Accepted",
            message: "Otp is sent to your number.",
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
    const { number, userOtp } = validated.data

    try {
        const refused = await limitCode("forgetPin", number)
        if (refused) return refused
        // return if otp didn't match and cache is not available
        const cachedOtp = await cache.get(`forgetPin:${number}`)
        if (cachedOtp !== userOtp) {
            return {
                success: false,
                status: "403 Forbidden",
                message: "Wrong Otp",
            }
        }
        // only the browser that entered the code gets the token to set a PIN
        const token = randomBytes(32).toString("hex")
        await cache.set(`setPinToken:${number}`, token, CODE_EXPIRY)
        await cache.del(`forgetPin:${number}`)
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
    const { number, userPin, token } = validated.data

    try {
        const cacheToken = await cache.get(`setPinToken:${number}`)
        if (cacheToken !== token) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "Token is expired",
            }
        }
        // Delete the token so it can't be reused
        await cache.del(`setPinToken:${number}`)
        // update pin after hashing it
        const hashedPin = await bcrypt.hash(userPin, env.SLAT_ROUNDS)
        const [user] = await db
            .update(users)
            .set({ pin: hashedPin })
            .where(eq(users.phoneNumber, number))
            .returning({ id: users.id })
        // wrong tries with the old PIN don't count any more
        await pinWasRight(number)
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
