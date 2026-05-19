import { z } from "zod";
import { emailAddress } from "./auth.type";
import { phoneNumber } from "./user.type";

export const MAX_CONTACTS = 10_000;

const contact = z.object({
  name: z.string().trim().min(1).max(255),
  emails: z.array(emailAddress).max(20),
  numbers: z.array(phoneNumber).max(20),
});

export type ImportedContact = z.infer<typeof contact>;

export const ImportContactsSchema = z.object({
  contacts: z.array(contact).min(1).max(MAX_CONTACTS),
});

export type ImportContactsBody = z.infer<typeof ImportContactsSchema>;
