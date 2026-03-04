import { eq } from "drizzle-orm"
import { db } from "@db/db"
import { chats } from "@db/schema/chats"
import { messages, MessageTableInsert } from "@db/schema/messages"

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

// save a message and keep the chat's "last message" fields up to date
export async function saveMessage(
    tx: Transaction,
    { chatId, senderId, content, messageType, replyTo }: MessageTableInsert,
) {
    const [message] = await tx
        .insert(messages)
        .values({ chatId, senderId, content, messageType, replyTo })
        .returning()
    await tx
        .update(chats)
        .set({
            lastMessageId: message.id,
            lastMessageContent: message.content,
            lastMessageSender: message.senderId,
            lastMessageTimestamp: new Date(),
        })
        .where(eq(chats.id, chatId))
    return message
}
