import { env } from "@configs/env.config"
import { UWSReq, UWSRes } from "../types/type.uws"
import logger from "@configs/logger.config"
import cookieParser from "@utils/cookieParser"
import jwt from "jsonwebtoken"
import getCorsHeaders from "@/utils/getCorsHeaders"
import Response from "@shared/types/response.type"
import resHeaders from "@utils/writeResHeaders"

export default function authMiddleware<T = any>(
    next: (res: UWSRes, req: UWSReq) => void,
) {
    return (res: UWSRes, req: UWSReq) => {
        try {
            const cookies = cookieParser(req)
            if (!cookies.accessToken) throw new Error("Access token missing")

            const verifiedData = jwt.verify(cookies.accessToken, env.JWT_SECRET, {
                audience: "access",
            })
            res.user = verifiedData
            // calling the next handler that is passed
            next(res, req)
        } catch (error: any) {
            logger.error(`JWT Error: ${error.message}`, error)

            // without CORS headers the browser hides the 401 from the frontend
            const response: Response = {
                success: false,
                status: "401 Unauthorized",
                message:
                    error.name === "TokenExpiredError"
                        ? "Token expired"
                        : "Invalid token",
            }
            resHeaders(res, response, getCorsHeaders(req))
            res.end(JSON.stringify(response))
        }
    }
}
