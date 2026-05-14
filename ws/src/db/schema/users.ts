import { relations } from "drizzle-orm"
import { chats } from "./chats"
import { messages } from "./messages"
import {
  pgTable,
  text,
  boolean,
  uuid,
  timestamp,
  varchar,
  bigint,
  index,
} from "drizzle-orm/pg-core"
import { chatMembers } from "./chatMembers"
import { messageStatus } from "./messageStatus"
import { timestamps } from "@db/columnHelper"
import { contacts } from "./contacts"

export const users = pgTable(
  "users",
  {
    id: uuid().primaryKey().defaultRandom(),
    name: varchar({ length: 255 }).notNull(),
    email: varchar({ length: 255 }).unique().notNull(),
    // not confirmed, so several accounts can have the same one
    phoneNumber: varchar({ length: 255 }),
    pin: varchar({ length: 255 }).notNull(), // empty for accounts made with Google
    profilePicture: text(),
    lastSeen: timestamp({ withTimezone: true }),
    isVerified: boolean().notNull().default(false),
    verifiedAt: timestamp({ withTimezone: true }),
    googleAccessToken: text(),
    googleAccessExpiry: bigint({ mode: "number" }),
    googleRefreshToken: text(),
    googleRefreshExpiry: text(),
    ...timestamps,
  },
  (table) => [index().on(table.phoneNumber)],
)

export const usersRelations = relations(users, ({ many }) => ({
  chatInitatedByUser: many(chats, {
    relationName: "chatsOfUser",
  }),
  lastMessageSentInChats: many(chats, {
    relationName: "chatsInUserIsTheOneWhoSentLastMessage",
  }),
  allChatMembershipOfUser: many(chatMembers),
  allMessagesOfUser: many(messages),
  messageStatusesOfUser: many(messageStatus), // Plural for many relation
  allContactsOfUser: many(contacts),
}))
