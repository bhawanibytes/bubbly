import { db } from "@db/db"
import { chats } from "@schema/chats"
import { users } from "@schema/users"
import logger from "@configs/logger.config"
import { and, eq, inArray, sql } from "drizzle-orm"
import { UWSReq, UWSRes } from "@/types/type.uws"
import { chatMembers } from "@schema/chatMembers"
import Response from "@shared/types/response.type"
import { CreateDmChatBody, leaveGroupBody } from "@shared/types/body/chat.type"
import { saveMessage } from "@utils/saveMessage"
import { getChatForUser } from "@utils/getChatForUser"
import { sendToUsers } from "@controllers/socket.controllers"
import { notInTrial, refuseTrialMessage } from "@controllers/trial.controllers"
import { answerVisitor, isSamplePerson } from "@utils/trial"

// createChat (1-to-1 or group)

// getChatsForUser (all conversations with latest message preview)

// getChatDetails (members, metadata, pinned msgs)

// leaveChat (exit group)

// deleteChat (remove conversation for self/archive)

// create a dm chat
export async function createDmChat(
    res: UWSRes,
    req: UWSReq,
    body: CreateDmChatBody,
): Promise<Response> {
    const senderId = res.user.id
    // Todo: message type should be manually checked
    const { receiverNumber, messageContent, messageType, replyTo } = body
    //ensure both from and receiverNumber received correctly
    if (!senderId || !receiverNumber || !messageContent) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "All arg required",
        }
    }
    try {
        if (res.user.trial) {
            if (!isSamplePerson(receiverNumber)) return notInTrial()
            const refused = await refuseTrialMessage(senderId, messageContent)
            if (refused) return refused
        }
        // finds if receiver has an account, else returns
        const [receiver] = await db
            .select()
            .from(users)
            .where(
                and(
                    eq(users.phoneNumber, receiverNumber),
                    eq(users.isVerified, true),
                ),
            )
        // return if receiver not available on platform
        if (!receiver) {
            return {
                success: false,
                status: "404 Not Found",
                message: "User not found",
            }
        }

        if (receiver.id === senderId) {
            return {
                success: false,
                status: "400 Bad Request",
                message: "You can not start a chat with yourself",
            }
        }

        // find the DM they already have, or create one, and save the message in it
        const { chatId, isNew } = await db.transaction(async (tx) => {
            // first messages sent at the same moment would each create a chat,
            // so requests for the same two people wait for each other
            const pair = [senderId, receiver.id].sort().join()
            await tx.execute(
                sql`select pg_advisory_xact_lock(hashtextextended(${pair}, 0))`,
            )

            const dmsOfSender = tx
                .select({ chatId: chatMembers.chatId })
                .from(chatMembers)
                .innerJoin(chats, eq(chatMembers.chatId, chats.id))
                .where(
                    and(
                        eq(chatMembers.userId, senderId),
                        eq(chats.isGroup, false),
                    ),
                )
            const [existing] = await tx
                .select({ chatId: chatMembers.chatId })
                .from(chatMembers)
                .where(
                    and(
                        inArray(chatMembers.chatId, dmsOfSender),
                        eq(chatMembers.userId, receiver.id),
                    ),
                )

            let chatId = existing?.chatId
            if (!chatId) {
                const [chatCreated] = await tx
                    .insert(chats)
                    .values({ isGroup: false, createdBy: senderId })
                    .returning()
                chatId = chatCreated.id
                await tx.insert(chatMembers).values([
                    { chatId, userId: senderId },
                    { chatId, userId: receiver.id },
                ])
            }
            await saveMessage(tx, {
                chatId,
                senderId,
                content: messageContent,
                messageType,
                replyTo,
            })
            return { chatId, isNew: !existing }
        })

        // each side sees the other person as the member of the chat
        const [senderChat, receiverChat] = await Promise.all([
            getChatForUser(chatId, senderId),
            getChatForUser(chatId, receiver.id),
        ])
        if (!senderChat || !receiverChat) {
            throw new Error("Unexpected code path")
        }
        sendToUsers([senderId], { type: "chat:new", chat: senderChat })
        sendToUsers([receiver.id], { type: "chat:new", chat: receiverChat })
        if (res.user.trial) answerVisitor(chatId, senderId)

        return {
            success: true,
            status: "201 Created",
            message: isNew
                ? "Chat created."
                : "Message sent on your already created DM",
            data: senderChat,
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

// // send a dm message
// export async function sendDm(
//   res: UWSRes,
//   req: UWSReq,
//   body: SendDmBody,
// ): Promise<Response> {
//   const senderId = res.user.id
//   logger.info(`user from middleware in sendDm controller`, res.user)
//   const { chatId, messageContent, receiverNumber, messageType, replyedTo } =
//     body

//   //ensure senderId, chatId, receiverNumber, message received correctly
//   if (!senderId || !chatId || !receiverNumber || !messageContent) {
//     return {
//       success: false,
//       status: "400 Bad Request",
//       message: "All arg required",
//     }
//   }

//   try {
//     // finds if receiver has an account, else returns
//     const [receiver] = await db
//       .select()
//       .from(users)
//       .where(
//         and(eq(users.phoneNumber, receiverNumber), eq(users.isVerified, true)),
//       )
//     logger.info(`receiver from sendDm controller:`, receiver)
//     if (!receiver) {
//       return {
//         success: false,
//         status: "404 Not Found",
//         message: "User not found",
//       }
//     }

//     // is this sender part of this chat? if yes, send message if not return
//     const [senderMembership] = await db
//       .select()
//       .from(chatMembers)
//       .where(
//         and(eq(chatMembers.chatId, chatId), eq(chatMembers.userId, senderId)),
//       )
//     logger.info(
//       `Sender's membership from sendDm controller: ${senderMembership}`,
//       senderMembership,
//     )
//     if (!senderMembership) {
//       return {
//         success: false,
//         status: "400 Bad Request",
//         message: "Dont do this, you will be caught.",
//       }
//     }
//     const [isMessageSaved] = await db
//       .insert(messages)
//       .values({
//         chatId: chatId,
//         senderId: senderId,
//         content: messageContent,
//         messageType: messageType,
//         replyTo: replyedTo,
//       })
//       .returning()

//     return {
//       success: true,
//       status: "201 Created",
//       message: "Message saved",
//       data: isMessageSaved,
//     }
//   } catch (error) {
//     logger.error(`handler crashed with the error:`, error)
//     return {
//       success: false,
//       status: "500 Internal Server Error",
//       message: "Something Went Wrong",
//     }
//   }
// }

// fetch all/few chats of an user
export async function fetchChats(res: UWSRes, req: UWSReq): Promise<Response> {
    const userId = res.user.id
    const rawChatList = await db.query.users.findMany({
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
    // .select({
    //   chatId: chats.id,
    //   isGroup: chats.isGroup,
    //   groupName: chats.groupName,
    // })
    // .from(chats)
    // .innerJoin(chatMembers, eq(chats.id, chatMembers.chatId))
    // .where(eq(chatMembers.userId, userId))

    // const dmChatId = rawChatList
    //   .filter((chat) => chat.isGroup === false)
    //   .map((chat) => chat.chatId)

    // const listWithNumbers = await db
    //   .select({ chatId: chatMembers.chatId, userNumber: users.phoneNumber })
    //   .from(chatMembers)
    //   .innerJoin(users, eq(users.id, chatMembers.userId))
    //   .where(
    //     and(
    //       inArray(chatMembers.chatId, dmChatId),
    //       ne(chatMembers.userId, userId),
    //     ),
    //   )

    return {
        success: true,
        status: "200 OK",
        message: "Here is your all chats",
        data: rawChatList,
    }
}

// leave a group
export async function leaveGroup(
    res: UWSRes,
    req: UWSReq,
    body: leaveGroupBody,
): Promise<Response> {
    const userId = res.user.id
    const { chatId } = body
    // return if any of chatId , userId not provided
    if (!userId || !chatId) {
        return {
            success: false,
            status: "400 Bad Request",
            message: "All arg required",
        }
    }
    try {
        // check if user is member of that chat, if yes retrieved the Id from chatMember, if not
        const [userGroupMembership] = await db
            .select({ membershipId: chatMembers.chatId })
            .from(chatMembers)
            .innerJoin(chats, eq(chatMembers.chatId, chats.id))
            .where(
                and(
                    eq(chats.isGroup, true),
                    eq(chatMembers.chatId, chatId),
                    eq(chatMembers.userId, userId),
                ),
            )
            .limit(1)
        if (!userGroupMembership) {
            return {
                success: false,
                status: "400 Bad Request",
                message: "Don't this you will be caught",
            }
        }
        const [userLeftGroup] = await db
            .delete(chatMembers)
            .where(
                and(
                    eq(chatMembers.chatId, userGroupMembership.membershipId),
                    eq(chatMembers.userId, userId),
                ),
            )
            .returning({
                deletedId: chatMembers.chatId,
                deletedUser: chatMembers.userId,
            })

        return {
            success: true,
            status: "202 Accepted",
            message: "You left the group",
            data: userLeftGroup,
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
