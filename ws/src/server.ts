import uWS from "uWebSockets.js"
import { env } from "@configs/env.config"
import logger from "@configs/logger.config"
import getCORSHeaders from "@utils/getCorsHeaders"
import registerChatRoutes from "@routes/chat.route"
import registerAuthRoutes from "@routes/auth.route"
import registerUserRoutes from "@routes/user.route"
import registerContactRoutes from "@routes/contact.route"
import registerSettingRoutes from "@routes/setting.route"
import registerMessageRoutes from "./routes/message.route"
import { registerSocket } from "@controllers/socket.controllers"
import registerIntegrationRoutes from "@routes/integration.routes"
import { deleteExpiredTrials } from "@utils/trial"

const port = env.SERVER_PORT
const app = uWS.App()

// handle cors; write cors headers to preflight iteratively
app.options("/*", (res, req) => {
    const corsHeaders = getCORSHeaders(req)
    for (const key in corsHeaders) {
        res.writeHeader(key, corsHeaders[key])
    }
    res.writeStatus("204 No Content").end()
})

// live updates
registerSocket(app)

app.any("/", (res, req) => {
    const query = req.getQuery()
    const params = new URLSearchParams(query)

    // only link back to our own frontend, "from" can be written by anyone
    const from = params.get("from") ?? ""
    const redirectUrl =
        URL.canParse(from) && new URL(from).origin === env.FRONTEND_URL
            ? new URL(from).href
            : env.FRONTEND_URL

    res.writeHeader("Content-Type", "text/html")
    res.end(`<body style="background:#0d1117;color:#c9d1d9;font-family:monospace;padding:20px">
  Thanks for waking up the backend. Now you can use Bubbly.
  <a href="${redirectUrl}" style="color:#58a6ff">Go back to Bubbly</a></body>`)
})

// register all routes
registerAuthRoutes(app)
registerChatRoutes(app)
registerUserRoutes(app)
registerMessageRoutes(app)
registerContactRoutes(app)
registerSettingRoutes(app)
registerIntegrationRoutes(app)
// register all routes

// catch all unmatched or bad req
app.any("/*", (res, req) => {
    req
    res.end("notthing to see here")
})

// port and server config
app.listen(port, (token) => {
    if (token) {
        logger.info(`Listening to port ${port}`)
        deleteExpiredTrials()
        setInterval(deleteExpiredTrials, 60 * 60 * 1000)
    } else {
        logger.error(`Failed to listen to port ${port}`)
    }
})

export default app
