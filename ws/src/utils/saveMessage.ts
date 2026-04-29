import { and, eq } from "drizzle-orm"
import { db } from "@db/db"
import { chats } from "@db/schema/chats"
import { messages, MessageTableInsert } from "@db/schema/messages"

type Transaction = Parameters<Parameters<typeof db.transaction>[0]>[0]

/**
 * Saves a message and keeps the chat's "last message" fields up to date. With an
 * id that is already saved, it returns that message: the sender didn't get our
 * first answer and tried again.
 */
export async function saveMessage(
    tx: Transaction,
    {
        id,
        chatId,
        senderId,
        content,
        messageType,
        replyTo,
        createdAt,
    }: MessageTableInsert,
) {
    const [message] = await tx
        .insert(messages)
        .values({
            id,
            chatId,
            senderId,
            content,
            messageType,
            replyTo,
            createdAt,
        })
        .onConflictDoNothing()
        .returning()
    if (!message) {
        const [saved] = await tx
            .select()
            .from(messages)
            .where(
                and(
                    eq(messages.id, id!),
                    eq(messages.chatId, chatId),
                    eq(messages.senderId, senderId),
                ),
            )
        if (!saved) throw new Error("This id belongs to another message")
        return saved
    }
    await tx
        .update(chats)
        .set({
            lastMessageId: message.id,
            lastMessageContent: message.content,
            lastMessageSender: message.senderId,
            lastMessageTimestamp: createdAt ?? new Date(),
        })
        .where(eq(chats.id, chatId))
    return message
}
