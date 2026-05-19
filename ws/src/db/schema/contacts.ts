import { relations } from "drizzle-orm"
import { index, pgTable, text, uuid, varchar } from "drizzle-orm/pg-core"
import { timestamps } from "@db/columnHelper"
import { users } from "./users"

// one row for each person someone imported
export const contacts = pgTable(
    "contacts",
    {
        id: uuid().primaryKey().defaultRandom(),
        userId: uuid()
            .references(() => users.id)
            .notNull(),
        name: varchar({ length: 255 }).notNull(),
        emails: text().array().notNull(),
        numbers: text().array().notNull(),
        // importing again replaces only what came from the same place
        source: text({ enum: ["google", "file"] }).notNull(),
        ...timestamps,
    },
    (table) => [index().on(table.userId)],
)

export const contactsRelations = relations(contacts, ({ one }) => ({
    thisContactBelongs: one(users, {
        fields: [contacts.userId],
        references: [users.id],
    }),
}))
