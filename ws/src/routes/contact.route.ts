import { AppType } from "../types/type.uws"
import authMiddleware from "@middlewares/auth.middleware"
import asyncJsonCorsMiddleware from "@wrappers/asyncJsonCorsMiddleware.wrapper"
import { importContactFile } from "@controllers/contact.controllers"

export default function registerContactRoutes(app: AppType) {
    app.post(
        "/import-contacts",
        authMiddleware(asyncJsonCorsMiddleware(importContactFile)),
    )
}
