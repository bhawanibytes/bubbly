import jwt from "jsonwebtoken"
import { env } from "@configs/env.config"

// cookies that sign a user out, in every tab of this browser
export function clearAuthCookies() {
    const attributes = "Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=0"
    return [`accessToken=; ${attributes}`, `refreshToken=; ${attributes}`]
}

// cookies that sign a user in
export function createAuthCookies(userId: string) {
    const attributes = `Path=/; HttpOnly; Secure; SameSite=Strict; Max-Age=${3600 * 24 * 7}`
    // the audience says what a token is for, so one can't be used as another
    const sign = (audience: "access" | "refresh", expiresIn: "1D" | "7D") =>
        jwt.sign({ id: userId }, env.JWT_SECRET, { audience, expiresIn })
    return [
        `accessToken=${sign("access", "1D")}; ${attributes}`,
        `refreshToken=${sign("refresh", "7D")}; ${attributes}`,
    ]
}
