import { randomBytes } from "crypto"
import { URLSearchParams } from "url"
import { UWSReq, UWSRes } from "@/types/type.uws"
import Response from "@shared/types/response.type"
import { env } from "@configs/env.config"
import logger from "@configs/logger.config"
import { getGoogleProfile, getGoogleTokens } from "@utils/getGoogleTokens"
import { db } from "@db/db"
import { users } from "@db/schema/users"
import { eq } from "drizzle-orm"
import cache from "@configs/cache.config"
import { listConnection } from "@utils/fetchContacts"
import { saveContacts } from "@utils/contacts"
import { createAuthCookies } from "@utils/authCookies"

// stored instead of a user id when the user is signing in, not importing contacts
const LOGIN = "login"

const CONTACTS_SCOPE = "https://www.googleapis.com/auth/contacts.readonly"

const stateKey = (state: string) => `bubbly:GoogleState:${state}justnow`

const redirect = (path: string, headers = {}): Response => ({
    status: "302 Found",
    success: true,
    message: "Redirected successfully",
    headers: { ...headers, Location: `${env.FRONTEND_URL}${path}` },
})

// send the user to Google, and remember for 5 minutes why
async function redirectToGoogle(
    purpose: string,
    googleParams: Record<string, string>,
): Promise<Response> {
    const state = randomBytes(16).toString("hex")
    await cache.set(stateKey(state), purpose, {
        expiration: { type: "EX", value: 300 },
    })

    const params = new URLSearchParams({
        client_id: env.GOOGLE_CLIENT_ID,
        redirect_uri: env.GOOGLE_REDIRECT_URI,
        response_type: "code",
        state,
        ...googleParams,
    })

    return {
        status: "302 Found",
        success: true,
        message: "Redirected successfully",
        headers: {
            "Set-Cookie": `google_oauth_state=${state}; HttpOnly; Path=/; Secure; SameSite=Lax`,
            Location: `https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`,
        },
    }
}

// Authorize for Google Contacts
export async function googleAuth(res: UWSRes, req: UWSReq): Promise<Response> {
    if (res.user.trial) return redirect("/dashboard")
    return redirectToGoogle(res.user.id, {
        scope: `openid email profile ${CONTACTS_SCOPE}`,
        access_type: "offline", // ensures refresh_token
        include_granted_scopes: "true",
        prompt: "consent", // ensures refresh token on repeat grants
    })
}

// Sign in with Google, or create an account
export async function googleLogin(res: UWSRes, req: UWSReq): Promise<Response> {
    return redirectToGoogle(LOGIN, {
        scope: "openid email profile",
        prompt: "select_account",
    })
}

async function signInWithGoogle(code: string): Promise<Response> {
    try {
        const tokens = await getGoogleTokens({ code })
        const profile = await getGoogleProfile(tokens.id_token)
        if (!profile) return redirect("/login?google=failed")
        // Google confirmed the address, so no code is needed for a new account.
        // It has no PIN until the owner chooses one with "Forgot your PIN?"
        const account = {
            name: profile.name.slice(0, 255),
            pin: "",
            isVerified: true,
        }
        await db
            .insert(users)
            .values({ email: profile.email, ...account })
            .onConflictDoUpdate({
                target: users.email,
                set: account,
                setWhere: eq(users.isVerified, false),
            })
        const [user] = await db
            .select({ id: users.id })
            .from(users)
            .where(eq(users.email, profile.email))

        return redirect("/dashboard", {
            "Set-Cookie": createAuthCookies({ id: user.id }),
        })
    } catch (error) {
        logger.error(`Google sign-in failed: ${error}`)
        return redirect("/login?google=failed")
    }
}

// The dashboard shows what happened, see SettingMainContent.tsx
async function importContacts(userId: string, code: string): Promise<Response> {
    try {
        const tokens = await getGoogleTokens({ code })
        // Google's page has a box for contacts, which people can leave empty
        if (!tokens.scope?.split(" ").includes(CONTACTS_SCOPE)) {
            return redirect("/dashboard?google=not-allowed")
        }
        // before the transaction, so a failure here keeps the old contacts
        const imported = await listConnection({
            access_token: tokens.access_token!,
            refresh_token: tokens.refresh_token!,
            userId,
        })

        await db.transaction(async (tx) => {
            await tx
                .update(users)
                .set({
                    googleAccessToken: tokens.access_token,
                    googleAccessExpiry: tokens.expiry_date,
                    googleRefreshToken: tokens.refresh_token,
                })
                .where(eq(users.id, userId))
            await saveContacts(tx, userId, "google", imported)
        })
        return redirect("/dashboard?google=imported")
    } catch (error) {
        logger.error(`Google contact import failed: ${error}`)
        return redirect("/dashboard?google=failed")
    }
}

export async function googleCallback(
    res: UWSRes,
    req: UWSReq,
): Promise<Response> {
    const query = req.getQuery() // e.g. code=...&state=...
    const params = new URLSearchParams(query)
    const code = params.get("code")
    const state = params.get("state")

    // 1. Validate state
    const cookie = req.getHeader("cookie") || ""
    //
    const userId = state ? await cache.get(stateKey(state)) : null

    if (!state || !userId) {
        return {
            status: "400 Bad Request",
            message: "Param is missing",
            success: false,
        }
    }

    // match is function on string in nodejs that accept regex for evaluting
    const match = cookie.match(/google_oauth_state=([^;]+)/)
    if (!match || match[1] !== state) {
        return {
            status: "400 Bad Request",
            message: "State tempared",
            success: false,
        }
    }

    // each state works once
    await cache.del(stateKey(state))

    // there is no code when the user pressed cancel on Google's page
    if (!code) return redirect(userId === LOGIN ? "/login" : "/dashboard")

    if (userId === LOGIN) return signInWithGoogle(code)

    return importContacts(userId, code)
}
