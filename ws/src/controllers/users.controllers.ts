import { and, eq, ne } from "drizzle-orm"
import { UWSReq, UWSRes } from "@/types/type.uws"
import { db } from "@db/db"
import { users } from "@db/schema/users"
import { FindPeopleBody, FindPeopleSchema } from "@shared/types/body/user.type"
import Response from "@shared/types/response.type"
import { notInTrial } from "@controllers/trial.controllers"
import { hideEmail } from "@utils/hideEmail"
import { limitSearch } from "@utils/rateLimit"

// updateUserProfile (name, avatar, status, bio)

// setOnlineStatus (online/offline/last seen)

// block/unblockUser

/** Who uses this email address or number? A number can belong to several accounts. */
export async function findPeople(
    res: UWSRes,
    req: UWSReq,
    body: FindPeopleBody,
): Promise<Response> {
    if (res.user.trial) return notInTrial()
    const validated = FindPeopleSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
            error: validated.error.format(),
        }
    }
    const { address } = validated.data
    const refused = await limitSearch(res.user.id)
    if (refused) return refused

    const isEmail = address.includes("@")
    const found = await db
        .select({ id: users.id, name: users.name, email: users.email })
        .from(users)
        .where(
            and(
                eq(isEmail ? users.email : users.phoneNumber, address),
                eq(users.isVerified, true),
                ne(users.id, res.user.id),
            ),
        )
        .limit(5)

    return {
        success: true,
        status: "200 OK",
        message: "People with this address",
        data: {
            people: isEmail
                ? found
                : found.map((person) => ({
                      ...person,
                      email: hideEmail(person.email),
                  })),
        },
    }
}
