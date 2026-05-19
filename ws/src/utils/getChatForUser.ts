import { eq, ne } from "drizzle-orm"
import { db } from "@db/db"
import { chats } from "@db/schema/chats"
import { chatMembers } from "@db/schema/chatMembers"

export const PERSON = { id: true, name: true, email: true } as const

// a chat with its messages and the other members, as the given user sees it
export function getChatForUser(chatId: string, userId: string) {
    return db.query.chats.findFirst({
        where: eq(chats.id, chatId),
        with: {
            allMessagesOfThisChat: {
                orderBy: (messages, { asc }) => [asc(messages.createdAt)],
            },
            membersOfThisChat: {
                where: ne(chatMembers.userId, userId),
                with: {
                    userToWhichThisMembershipBelongTo: {
                        columns: PERSON,
                    },
                },
            },
        },
    })
}
