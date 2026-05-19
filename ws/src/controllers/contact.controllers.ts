import { UWSReq, UWSRes } from "@/types/type.uws"
import { db } from "@db/db"
import {
    ImportContactsBody,
    ImportContactsSchema,
} from "@shared/types/body/contact.type"
import Response from "@shared/types/response.type"
import { notInTrial } from "@controllers/trial.controllers"
import { getContacts, saveContacts } from "@utils/contacts"

// the browser reads the file and sends only names, email addresses and numbers
export async function importContactFile(
    res: UWSRes,
    req: UWSReq,
    body: ImportContactsBody,
): Promise<Response> {
    if (res.user.trial) return notInTrial()
    const validated = ImportContactsSchema.safeParse(body)
    if (!validated.success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "Validation failed",
        }
    }
    const userId = res.user.id
    await db.transaction((tx) =>
        saveContacts(tx, userId, "file", validated.data.contacts),
    )
    return {
        success: true,
        status: "201 Created",
        message: "Contacts imported",
        data: { contacts: await getContacts(userId) },
    }
}
