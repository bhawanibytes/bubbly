import { db } from "@db/db"
import { UWSReq, UWSRes } from "@/types/type.uws"
import {
    fetchMessagesBody,
    SendMessageBody,
} from "@shared/types/body/message.type"
import { eq, inArray, ne, sql } from "drizzle-orm"
import Response from "@shared/types/response.type"
import { chats } from "@db/schema/chats"
import { users } from "@db/schema/users"
import { chatMembers } from "@db/schema/chatMembers"
import logger from "@configs/logger.config"
import { getContacts } from "@utils/contacts"
import { PERSON } from "@utils/getChatForUser"
import { clearAuthCookies } from "@utils/authCookies"
import { saveMessage } from "@utils/saveMessage"
import { answerVisitor } from "@utils/trial"
import { z } from "zod"
import { sendToUsers } from "@controllers/socket.controllers"
import { refuseTrialMessage } from "@controllers/trial.controllers"

// sendMessage (text, emoji, media, replies)

// firstLoad
export async function fetchAllChatsAndMessages(
    res: UWSRes,
    req: UWSReq,
): Promise<Response> {
    const userId: string = res.user.id
    try {
        // find all chatIds of which this user is a member
        const allChats = await db.query.chatMembers.findMany({
            where: eq(chatMembers.userId, userId),
            columns: {
                chatId: true,
            },
            orderBy: (chatMembers, { desc }) => [desc(chatMembers.createdAt)],
        })

        const arrOfChat = allChats.map((chatObj) => chatObj.chatId)

        const dbQuery = await db.transaction(async (tx) => {
            const messageRecords = await tx.query.chats.findMany({
                where: inArray(chats.id, arrOfChat),
                with: {
                    allMessagesOfThisChat: {
                        orderBy: (messages, { asc }) => [
                            asc(messages.createdAt),
                        ],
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
                // older chats have no lastMessageTimestamp, keep them at the end
                orderBy: (chats) => [
                    sql`${chats.lastMessageTimestamp} desc nulls last`,
                ],
            })

            const user = await tx.query.users.findFirst({
                where: eq(users.id, userId),
                columns: {
                    ...PERSON,
                    phoneNumber: true,
                    googleRefreshToken: true,
                },
            })
            return { messageRecords, user }
        })
        if (!dbQuery.user) {
            return {
                success: false,
                status: "401 Unauthorized",
                message: "This account doesn't exist any more",
                headers: { "Set-Cookie": clearAuthCookies() },
            }
        }
        const { googleRefreshToken, ...me } = dbQuery.user

        return {
            success: true,
            status: "200 OK",
            message: "Here is your all messages of this chat and contacts",
            data: {
                me,
                contactIntergration: Boolean(googleRefreshToken),
                chatList: dbQuery.messageRecords,
                contacts: await getContacts(userId),
            },
        }
    } catch (error) {
        logger.error(`handler crashed with the error:`, error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// send a message in a given chatId of DM
export async function sendDM(
    res: UWSRes,
    req: UWSReq,
    body: SendMessageBody,
): Promise<Response> {
    const senderId = res.user.id
    const { chatId, content, messageType, replyTo, id } = body

    //ensure minimum required parameters, senderId, chatId, messageContent received correctly
    if (!senderId || !chatId || !content || !z.uuid().safeParse(id).success) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "All arg required",
        }
    }

    try {
        if (res.user.trial) {
            const refused = await refuseTrialMessage(senderId, content)
            if (refused) return refused
        }
        // is this sender part of this chat? if yes, send message if not return
        const members = await db.query.chatMembers.findMany({
            where: eq(chatMembers.chatId, chatId),
            columns: { userId: true },
        })
        if (!members.some((member) => member.userId === senderId)) {
            return {
                success: false,
                status: "400 Bad Request",
                message: "Dont do this, you will be caught.",
            }
        }

        const message = await db.transaction((tx) =>
            saveMessage(tx, {
                id,
                chatId,
                senderId,
                content,
                messageType,
                replyTo,
            }),
        )

        // show it on every member's open tabs, including the sender's other tabs
        sendToUsers(
            members.map((member) => member.userId),
            { type: "message:new", message },
        )
        if (res.user.trial) answerVisitor(chatId, senderId)

        return {
            success: true,
            status: "201 Created",
            message: "Message saved",
            data: message,
        }
    } catch (error) {
        logger.error(`handler crashed with the error:`, error)
        return {
            success: false,
            status: "500 Internal Server Error",
            message: "Something Went Wrong",
        }
    }
}

// getMessages (with pagination & filters like date)// fetch all/few message of an chat
export async function fetchMessages(
    res: UWSRes,
    req: UWSReq,
    body: fetchMessagesBody,
): Promise<Response> {
    const userId = res.user.id
    // const { chatId } = body
    const listOfChats = await db.query.users.findMany({
        where: eq(users.id, userId),
        with: {
            allChatMembershipOfUser: {
                columns: {
                    chatId: true,
                },
                orderBy: (chatMembers, { desc }) => [
                    desc(chatMembers.createdAt),
                ],
            },
            // chatMembers: {      orderBy: (chatMembers, { desc }) => [desc(chatMembers.joinedAt)],    },    messages:       orderBy: (messages, { desc }) => [desc(messages.createdAt)],    },
        },
    })

    // const chatMessages = await db
    //   .select()
    //   .from(messages)
    //   .innerJoin(chatMembers, eq(chatMembers.chatId, messages.chatId))
    //   .where(and(eq(messages.chatId, chatId), eq(chatMembers.userId, userId)))
    //   .orderBy(messages.createdAt)
    const dmChatId = listOfChats
        // .filter((chat) => chat.isGroup === false)
        .map((chat) => chat.allChatMembershipOfUser)
        .map((chat) => chat)
    const chatMessages = db.query.chats.findMany({
        // where: inArray(chats.id, dmChatId),
        with: {
            allMessagesOfThisChat: {
                orderBy: (messages, { desc }) => [desc(messages.createdAt)],
            },
        },
        orderBy: (chats, { desc }) => [desc(chats.lastMessageTimestamp)],
    })
    return {
        success: true,
        status: "200 OK",
        message: "Here is your all messages of this chat",
        // data: chatMessages,
    }
}

// editMessage

// deleteMessage (soft delete for sender, hard delete for admins)

// reactToMessage (emoji reactions)

// markAsRead (read receipts / delivery status)

// pinMessage / unpinMessage

// forwardMessage
