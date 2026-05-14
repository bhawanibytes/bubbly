import { randomUUID } from "crypto"
import { and, eq, inArray, like, sql } from "drizzle-orm"
import { db } from "@db/db"
import logger from "@configs/logger.config"
import { chatMembers } from "@db/schema/chatMembers"
import { chats } from "@db/schema/chats"
import { contacts } from "@db/schema/contacts"
import { messages } from "@db/schema/messages"
import { messageStatus } from "@db/schema/messageStatus"
import { users } from "@db/schema/users"
import { saveMessage } from "@utils/saveMessage"
import { sendToUsers } from "@controllers/socket.controllers"

const REPLY_DELAY = 1500
const TRIAL_DOMAIN = "@trial.invalid" // see isTrialEmail()

interface SamplePerson {
    id: string
    name: string
    email: string
    chat: { fromVisitor?: boolean; minutesAgo: number; text: string }[]
    replies: string[] // one after the other, then from the start again
}

// everyone who tries Bubbly talks to these people, each in chats of their own
const SAMPLE_PEOPLE: SamplePerson[] = [
    {
        id: "00000000-0000-4000-8000-000000000001",
        name: "Meera Iyer",
        email: "meera@sample.invalid",
        chat: [
            { minutesAgo: 9, text: "Are you still coming tonight?" },
            {
                fromVisitor: true,
                minutesAgo: 7,
                text: "Yes, leaving in ten minutes",
            },
            {
                minutesAgo: 4,
                text: "Perfect. We are on the terrace, second floor",
            },
        ],
        replies: [
            "Got it, and without a refresh",
            "Open Bubbly in a second tab and write again. It shows up in both",
            "I’m a sample person, so I only know a few answers. Kabir can tell you how this works",
        ],
    },
    {
        id: "00000000-0000-4000-8000-000000000002",
        name: "Kabir Shah",
        email: "kabir@sample.invalid",
        chat: [
            {
                minutesAgo: 42,
                text: "Want to know how Bubbly works? Write me anything",
            },
        ],
        replies: [
            "Your message was saved on the server, and my answer came back over a connection that stays open",
            "If you lose your internet, Bubbly reconnects by itself and loads what you missed",
            "And if a message fails, you can send it again. It’s never saved twice",
        ],
    },
    {
        id: "00000000-0000-4000-8000-000000000003",
        name: "Dev Malhotra",
        email: "dev@sample.invalid",
        chat: [
            {
                fromVisitor: true,
                minutesAgo: 185,
                text: "Did the tickets arrive?",
            },
            { minutesAgo: 171, text: "Yes, four seats in row C" },
        ],
        replies: ["Sounds good", "I’ll tell the others", "See you there"],
    },
    {
        id: "00000000-0000-4000-8000-000000000004",
        name: "Aisha Khan",
        email: "aisha@sample.invalid",
        chat: [], // only a contact, so a first message can be tried too
        replies: [
            "Hi! That was the first message of a new chat",
            "Did you find the dark mode in settings?",
            "Talk to you later",
        ],
    },
]
const SAMPLE_IDS = SAMPLE_PEOPLE.map(({ id }) => id)

export const isSamplePerson = (id: string) => SAMPLE_IDS.includes(id)

/** Creates an account with contacts and a few chats. Returns the user's id. */
export function createTrial() {
    return db.transaction(async (tx) => {
        // the first trial ever also creates the sample people
        await tx
            .insert(users)
            .values(
                SAMPLE_PEOPLE.map(({ id, name, email }) => ({
                    id,
                    name,
                    email,
                    pin: "", // matches no PIN
                    isVerified: true,
                })),
            )
            .onConflictDoNothing()

        const [visitor] = await tx
            .insert(users)
            .values({
                name: "Visitor",
                email: `${randomUUID()}${TRIAL_DOMAIN}`,
                pin: "",
                isVerified: true,
            })
            .returning({ id: users.id })

        await tx.insert(contacts).values(
            SAMPLE_PEOPLE.map(({ name, email }) => ({
                userId: visitor.id,
                name,
                emails: [email],
                numbers: [],
                source: "file" as const,
            })),
        )

        for (const { id: sampleId, chat: lines } of SAMPLE_PEOPLE) {
            if (!lines.length) continue
            const [chat] = await tx
                .insert(chats)
                .values({ isGroup: false, createdBy: visitor.id })
                .returning({ id: chats.id })
            await tx.insert(chatMembers).values([
                { chatId: chat.id, userId: visitor.id },
                { chatId: chat.id, userId: sampleId },
            ])
            for (const { fromVisitor, minutesAgo, text } of lines) {
                await saveMessage(tx, {
                    chatId: chat.id,
                    senderId: fromVisitor ? visitor.id : sampleId,
                    content: text,
                    messageType: "text",
                    createdAt: new Date(Date.now() - minutesAgo * 60_000),
                })
            }
        }
        return visitor.id
    })
}

/** Lets the sample person in this chat answer the visitor's newest message. */
export async function answerVisitor(chatId: string, visitorId: string) {
    try {
        const members = await db
            .select({ id: chatMembers.userId })
            .from(chatMembers)
            .where(eq(chatMembers.chatId, chatId))
        const person = SAMPLE_PEOPLE.find((sample) =>
            members.some(({ id }) => id === sample.id),
        )
        if (!person) return
        const { chat, replies } = person
        const sent = await db.$count(
            messages,
            and(eq(messages.chatId, chatId), eq(messages.senderId, visitorId)),
        )
        const written = sent - chat.filter((line) => line.fromVisitor).length
        const content = replies[(written - 1) % replies.length]

        await new Promise((resolve) => setTimeout(resolve, REPLY_DELAY))
        const message = await db.transaction((tx) =>
            saveMessage(tx, {
                chatId,
                senderId: person.id,
                content,
                messageType: "text",
            }),
        )
        sendToUsers([visitorId], {
            type: "message:new",
            message,
        })
    } catch (error) {
        // the visitor may have ended the trial meanwhile
        logger.error(`A sample person could not answer: ${error}`)
    }
}

/** Deletes trial accounts with everything in them. */
async function deleteTrials(ids: string[]) {
    if (!ids.length) return
    await db.transaction(async (tx) => {
        const memberships = await tx
            .select({ chatId: chatMembers.chatId })
            .from(chatMembers)
            .where(inArray(chatMembers.userId, ids))
        const chatIds = memberships.map(({ chatId }) => chatId)

        // a chat points to its last message, and messages point to their chat
        await tx
            .update(chats)
            .set({ lastMessageId: null })
            .where(inArray(chats.id, chatIds))
        await tx
            .delete(messageStatus)
            .where(
                inArray(
                    messageStatus.messageId,
                    tx
                        .select({ id: messages.id })
                        .from(messages)
                        .where(inArray(messages.chatId, chatIds)),
                ),
            )
        await tx.delete(messages).where(inArray(messages.chatId, chatIds))
        await tx.delete(chatMembers).where(inArray(chatMembers.chatId, chatIds))
        await tx.delete(chats).where(inArray(chats.id, chatIds))
        await tx.delete(contacts).where(inArray(contacts.userId, ids))
        await tx.delete(users).where(inArray(users.id, ids))
    })
}

const isTrialUser = like(users.email, `%${TRIAL_DOMAIN}`)

export async function deleteTrial(userId: string) {
    const trial = await db
        .select({ id: users.id })
        .from(users)
        .where(and(eq(users.id, userId), isTrialUser))
    await deleteTrials(trial.map(({ id }) => id))
}

/** A login lasts one day. An hour later nobody can still be using the trial. */
export async function deleteExpiredTrials() {
    try {
        const expired = await db
            .select({ id: users.id })
            .from(users)
            .where(
                and(
                    isTrialUser,
                    sql`${users.createdAt} < now() - interval '25 hours'`,
                ),
            )
        await deleteTrials(expired.map(({ id }) => id))
    } catch (error) {
        logger.error(`Expired trials were not deleted: ${error}`)
    }
}
