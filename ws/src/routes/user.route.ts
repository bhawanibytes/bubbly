import { AppType } from "../types/type.uws"
import authMiddleware from "@middlewares/auth.middleware"
import asyncCorsJsonMiddlewareWrapper from "@/wrappers/asyncJsonCorsMiddleware.wrapper"

import { findPeople } from "@controllers/users.controllers"

export default function registerUserRoutes(app: AppType) {
    app.post(
        "/find-people",
        authMiddleware(asyncCorsJsonMiddlewareWrapper(findPeople)),
    )
}
