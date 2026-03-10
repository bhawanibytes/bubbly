import {
  googleAuth,
  googleCallback,
  googleLogin,
} from "@controllers/integration.controllers"
import { AppType } from "../types/type.uws"
import asyncCorsMiddlewareWrapper from "@wrappers/asyncCorsMiddleware.wrapper"
import authMiddleware from "@middlewares/auth.middleware"

export default function registerIntegrationRoutes(app: AppType) {
  app.get(
    "/google/auth",
    authMiddleware(asyncCorsMiddlewareWrapper(googleAuth)),
  )
  app.get("/google/login", asyncCorsMiddlewareWrapper(googleLogin))
  app.get("/google/callback", asyncCorsMiddlewareWrapper(googleCallback))
}
