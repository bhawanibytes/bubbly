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
    const sign = (expiresIn: "1D" | "7D") =>
        jwt.sign({ id: userId }, env.JWT_SECRET, { expiresIn })
    return [
        `accessToken=${sign("1D")}; ${attributes}`,
        `refreshToken=${sign("7D")}; ${attributes}`,
    ]
}
