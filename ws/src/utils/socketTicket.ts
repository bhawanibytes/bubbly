import jwt from "jsonwebtoken"
import { env } from "@configs/env.config"

// The socket connects straight to this server, where the browser doesn't send the
// login cookie of the frontend's address. It shows a short-lived ticket instead.
const audience = "socket"

export const createSocketTicket = (userId: string) =>
    jwt.sign({ id: userId }, env.JWT_SECRET, { audience, expiresIn: "30s" })

/** Returns the user's id, or throws. A login token isn't accepted. */
export const readSocketTicket = (ticket: string) =>
    (jwt.verify(ticket, env.JWT_SECRET, { audience }) as { id: string }).id
