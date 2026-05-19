import { AppType } from "../types/type.uws"
import authMiddleware from "@middlewares/auth.middleware"
import asyncJsonCorsMiddleware from "@wrappers/asyncJsonCorsMiddleware.wrapper"
import asyncCorsMiddlewareWrapper from "@/wrappers/asyncCorsMiddleware.wrapper"
import {
    contactIntegrationDetails,
    setNumber,
} from "@controllers/setting.controllers"

export default function registerSettingRoutes(app: AppType) {
    app.get(
        "/settings/contacts-details",
        authMiddleware(asyncCorsMiddlewareWrapper(contactIntegrationDetails)),
    )
    app.post(
        "/settings/number",
        authMiddleware(asyncJsonCorsMiddleware(setNumber)),
    )
}
