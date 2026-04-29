import { eq } from "drizzle-orm"
import { UWSReq, UWSRes } from "@/types/type.uws"
import { db } from "@db/db"
import { users } from "@db/schema/users"
import Response from "@shared/types/response.type"
import { createAuthCookies, readLogin } from "@utils/authCookies"
import { limitTrialMessage, limitTrials } from "@utils/rateLimit"
import { createTrial } from "@utils/trial"

// what a trial account may not do, so strangers can't bother real users
export const notInTrial = (): Response => ({
    success: false,
    status: "403 Forbidden",
    message: "You need an account for this.",
})

const MAX_LENGTH = 2000

export async function refuseTrialMessage(userId: string, content: string) {
    if (String(content).length > MAX_LENGTH) return notInTrial()
    return limitTrialMessage(userId)
}

const isLoggedIn = async (req: UWSReq) => {
    let id: string
    try {
        id = readLogin(req).id
    } catch {
        return false
    }
    const [user] = await db
        .select({ id: users.id })
        .from(users)
        .where(eq(users.id, id))
    return Boolean(user)
}

// signs a visitor in to a new account with sample people
export async function startTrial(res: UWSRes, req: UWSReq): Promise<Response> {
    // keep the account or trial this browser already has
    if (await isLoggedIn(req)) {
        return {
            success: true,
            status: "200 OK",
            message: "Already logged in",
        }
    }
    const refused = await limitTrials()
    if (refused) return refused

    const id = await createTrial()
    return {
        success: true,
        status: "201 Created",
        message: "Trial started",
        headers: { "Set-Cookie": createAuthCookies({ id, trial: true }) },
    }
}
