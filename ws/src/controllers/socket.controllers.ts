import { AppType } from "@/types/type.uws"
import { env } from "@configs/env.config"
import { readSocketTicket } from "@utils/socketTicket"
import type { SocketEvent } from "@shared/types/socket.type"

interface SocketUser {
    userId: string
}

let app: AppType

// every open tab of a user listens to that user's own topic
const userTopic = (userId: string) => `user:${userId}`

export function registerSocket(server: AppType) {
    app = server
    server.ws<SocketUser>("/ws", {
        compression: 0,
        idleTimeout: 60,
        maxPayloadLength: 1024, // clients only listen, messages are sent over HTTP
        maxBackpressure: 1024 * 1024,
        closeOnBackpressureLimit: true,
        maxLifetime: 60, // minutes; the client reconnects, so the login is checked again

        // only signed-in users coming from our own frontend can connect
        upgrade: (res, req, context) => {
            if (req.getHeader("origin") !== env.FRONTEND_URL) {
                res.writeStatus("403 Forbidden").end()
                return
            }
            let userId: string
            try {
                userId = readSocketTicket(req.getQuery("ticket") ?? "")
            } catch {
                res.writeStatus("401 Unauthorized").end()
                return
            }
            res.upgrade<SocketUser>(
                { userId },
                req.getHeader("sec-websocket-key"),
                req.getHeader("sec-websocket-protocol"),
                req.getHeader("sec-websocket-extensions"),
                context,
            )
        },
        open: (ws) => {
            ws.subscribe(userTopic(ws.getUserData().userId))
        },
    })
}

// push an event to every open tab of the given users
export function sendToUsers(userIds: string[], event: SocketEvent) {
    const payload = JSON.stringify(event)
    for (const userId of new Set(userIds)) {
        app.publish(userTopic(userId), payload)
    }
}

// onMessageRead (send read receipts)

// onTyping (typing indicators)

// onUserStatusChange (online/offline presence)
