import jwt from "jsonwebtoken"
import { UWSReq } from "@/types/type.uws"
import { env } from "@configs/env.config"
import cookieParser from "@utils/cookieParser"

interface Login {
    id: string
    trial?: boolean // see utils/trial.ts
}

// cookies that sign a user out, in every tab of this browser
export function clearAuthCookies() {
    const attributes = "Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"
    return [`accessToken=; ${attributes}`, `refreshToken=; ${attributes}`]
}

// cookies that sign a user in
export function createAuthCookies(login: Login) {
    const attributes = `Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${3600 * 24 * 7}`
    // the audience says what a token is for, so one can't be used as another
    const sign = (audience: "access" | "refresh", expiresIn: "1D" | "7D") =>
        jwt.sign(login, env.JWT_SECRET, { audience, expiresIn })
    return [
        `accessToken=${sign("access", "1D")}; ${attributes}`,
        `refreshToken=${sign("refresh", "7D")}; ${attributes}`,
    ]
}

/** Who is signed in. Throws when nobody is, or the login has expired. */
export function readLogin(req: UWSReq) {
    const { accessToken } = cookieParser(req)
    if (!accessToken) throw new Error("Access token missing")
    return jwt.verify(accessToken, env.JWT_SECRET, {
        audience: "access",
    }) as Login
}
