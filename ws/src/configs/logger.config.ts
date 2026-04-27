import { addColors, createLogger, format, transports } from "winston"
import { env } from "./env.config"
//colors
const colors = {
  info: "blue",
  warn: "yellow",
  error: "red",
  debug: "gray",
  deal: "black",
}
addColors(colors)

//formats
const baseFormat = format.combine(
  format.timestamp({ format: "YYYY-MM-DD HH:mm:ss" }),
  format.splat(),
  format.metadata({ fillExcept: ["timestamp", "level", "message", "stack"] }),
)
const consoleFormat = format.printf(
  ({ timestamp, level, message, metadata }) => {
    const timeOnly = timestamp as string
    const metaString =
      metadata && Object.keys(metadata).length
        ? `${JSON.stringify(metadata)}`
        : " "
    return `${timeOnly} [${level}] ${message} ${metaString}`
  },
)
const uppercaseFormat = format((info) => {
  info.level = info.level.toUpperCase()
  return info
})

const isDevelopment = env.NODE_ENV === "development"

const consoleTransport = new transports.Console({
  format: isDevelopment
    ? format.combine(uppercaseFormat(), format.colorize(), consoleFormat)
    : format.json(),
})

// hosts show what is printed, and lose files on every restart
const target = (file: string) =>
  isDevelopment
    ? new transports.File({ filename: `log/${file}` })
    : consoleTransport

const logger = createLogger({
  level: "info",
  format: baseFormat,
  transports: isDevelopment
    ? [
        new transports.File({ filename: "log/app.log", format: format.json() }),
        consoleTransport,
      ]
    : [consoleTransport],
  exceptionHandlers: [target("exceptions.log")],
  rejectionHandlers: [target("rejections.log")],
  exitOnError: false,
})

export default logger
