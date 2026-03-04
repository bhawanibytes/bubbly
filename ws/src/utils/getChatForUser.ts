import { eq, ne } from "drizzle-orm"
import { db } from "@db/db"
import { chats } from "@db/schema/chats"
import { chatMembers } from "@db/schema/chatMembers"

// a chat with its messages and the other members, as the given user sees it
export function getChatForUser(chatId: string, userId: string) {
    return db.query.chats.findFirst({
        where: eq(chats.id, chatId),
        with: {
            allMessagesOfThisChat: {
                with: {
                    senderOfThisMessage: { columns: { phoneNumber: true } },
                },
                orderBy: (messages, { asc }) => [asc(messages.createdAt)],
            },
            membersOfThisChat: {
                where: ne(chatMembers.userId, userId),
                with: {
                    userToWhichThisMembershipBelongTo: {
                        columns: { phoneNumber: true },
                    },
                },
            },
        },
    })
}
