import {
    forgetPin,
    login,
    logout,
    requestLoginLink,
    setPin,
    signup,
    socketTicket,
    useLoginLink,
    verifyForgetPin,
    verifySignup,
} from "@controllers/auth.controllers"
import { startTrial } from "@controllers/trial.controllers"
import { AppType } from "@/types/type.uws"
import authMiddleware from "@middlewares/auth.middleware"
import asyncCorsMiddlewareWrapper from "@wrappers/asyncCorsMiddleware.wrapper"
import asyncJsonCorsMiddleware from "@wrappers/asyncJsonCorsMiddleware.wrapper"

export default function registerAuthRoutes(app: AppType) {
    app.post("/signup", asyncJsonCorsMiddleware(signup))
    app.post("/verify-signup", asyncJsonCorsMiddleware(verifySignup))
    app.post("/login", asyncJsonCorsMiddleware(login))
    app.post("/login-link", asyncJsonCorsMiddleware(requestLoginLink))
    app.post("/use-login-link", asyncJsonCorsMiddleware(useLoginLink))
    app.post("/trial", asyncCorsMiddlewareWrapper(startTrial))
    app.post("/logout", asyncCorsMiddlewareWrapper(logout))
    app.get(
        "/socket-ticket",
        authMiddleware(asyncCorsMiddlewareWrapper(socketTicket)),
    )
    app.post("/forget-pin", asyncJsonCorsMiddleware(forgetPin))
    app.post("/verify-forget-pin", asyncJsonCorsMiddleware(verifyForgetPin))
    app.post("/set-pin", asyncJsonCorsMiddleware(setPin))
}
