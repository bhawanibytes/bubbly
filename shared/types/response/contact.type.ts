import type { Person } from "./user.type";

export interface Contact {
  name: string;
  emails: string[];
  numbers: string[];
  // their account on Bubbly. Anyone can enter any number, so a match by number is
  // weaker than one by email
  account: (Person & { foundBy: "email" | "number" }) | null;
}
