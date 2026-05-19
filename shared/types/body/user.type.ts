import { z } from "zod";
import { emailAddress } from "./auth.type";

// with the country code, so one person can't have two spellings of a number
export const phoneNumber = z.string().regex(/^\+[1-9]\d{6,14}$/, "Invalid phone number");

/** An email address or a phone number, whichever you know. */
export const FindPeopleSchema = z.object({
  address: z.union([emailAddress, phoneNumber]),
});

export type FindPeopleBody = z.infer<typeof FindPeopleSchema>;

export const SetNumberSchema = z.object({ number: phoneNumber.nullable() });

export type SetNumberBody = z.infer<typeof SetNumberSchema>;
