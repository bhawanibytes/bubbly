import { UWSReq, UWSRes } from "../types/type.uws"
import logger from "@configs/logger.config"
import { readLogin } from "@utils/authCookies"
import getCorsHeaders from "@/utils/getCorsHeaders"
import Response from "@shared/types/response.type"
import resHeaders from "@utils/writeResHeaders"

export default function authMiddleware<T = any>(
    next: (res: UWSRes, req: UWSReq) => void,
) {
    return (res: UWSRes, req: UWSReq) => {
        try {
            res.user = readLogin(req)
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
