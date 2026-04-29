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
import { contacts } from "@db/schema/contacts"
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
                        with: {
                            senderOfThisMessage: {
                                columns: {
                                    phoneNumber: true,
                                },
                            },
                        },
                        orderBy: (messages, { asc }) => [
                            asc(messages.createdAt),
                        ],
                    },
                    membersOfThisChat: {
                        where: ne(chatMembers.userId, userId),
                        with: {
                            userToWhichThisMembershipBelongTo: {
                                columns: {
                                    phoneNumber: true,
                                },
                            },
                        },
                    },
                },
                // older chats have no lastMessageTimestamp, keep them at the end
                orderBy: (chats) => [
                    sql`${chats.lastMessageTimestamp} desc nulls last`,
                ],
            })

            // fetch Contacts in a Array
            const contactRecordsArray = await tx.query.contacts.findMany({
                where: eq(contacts.userId, userId),
                columns: {
                    contactName: true,
                    contactNumber: true,
                    availableOnPlatform: true,
                },
            })

            interface contactRecords {
                contactMap: Record<string, string>
                availabilityMap: Record<string, boolean>
            }

            let contactRecords: contactRecords = {
                contactMap: {},
                availabilityMap: {},
            }

            contactRecordsArray.forEach((c) => {
                contactRecords.contactMap[c.contactNumber] = c.contactName
                contactRecords.availabilityMap[c.contactNumber] =
                    c.availableOnPlatform
            })

            const userDetails = await tx.query.users.findFirst({
                where: eq(users.id, userId),
                columns: {
                    googleAccessToken: true,
                    googleRefreshToken: true,
                    phoneNumber: true,
                },
            })

            if (
                !userDetails ||
                !userDetails.googleAccessToken ||
                !userDetails.googleRefreshToken
            ) {
                return {
                    messageRecords,
                    contactRecords,
                    contactIntergration: false,
                    phoneNumber: userDetails?.phoneNumber,
                }
            }
            return {
                messageRecords,
                contactRecords,
                contactIntergration: true,
                phoneNumber: userDetails.phoneNumber,
            }
        })

        return {
            success: true,
            status: "200 OK",
            message: "Here is your all messages of this chat and contacts",
            data: {
                userId,
                userNumber: dbQuery.phoneNumber,
                contactIntergration: dbQuery.contactIntergration,
                chatList: dbQuery.messageRecords,
                contactRecords: dbQuery.contactRecords,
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
            with: {
                userToWhichThisMembershipBelongTo: {
                    columns: { phoneNumber: true },
                },
            },
        })
        const sender = members.find((member) => member.userId === senderId)
        if (!sender) {
            return {
                success: false,
                status: "400 Bad Request",
                message: "Dont do this, you will be caught.",
            }
        }

        const message = {
            ...(await db.transaction((tx) =>
                saveMessage(tx, {
                    id,
                    chatId,
                    senderId,
                    content,
                    messageType,
                    replyTo,
                }),
            )),
            senderOfThisMessage: sender.userToWhichThisMembershipBelongTo,
        }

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
