import twilio from "twilio"
import { env } from "./env.config"

const client = twilio(env.TWILIO_ACCOUNT_SID, env.TWILIO_AUTH_TOKEN)

// SMS costs money, so it is only sent in production.
// In development the code is printed in the terminal instead.
export default async function sendOtp(otp: string, number: string) {
  if (env.NODE_ENV !== "production") {
    console.log(`[dev] OTP for ${number} is ${otp}`)
    return "not sent in development"
  }
  const message = await client.messages.create({
    body: otp, // body of message
    to: number, // recipient number
    from: env.TWILIO_VIRTUAL_NUMBER, // The number from the message will be sent
  })
  return message.status
}
