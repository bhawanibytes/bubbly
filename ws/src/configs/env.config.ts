import "dotenv/config"
import * as z from "zod"
// Schema to parse Env Variable
const envSchema = z.object({
  SERVER_PORT: z.coerce.number<number>(),
  NODE_ENV: z.enum(["development", "production"], {
    error: (issue) => `NODE_ENV has to specified ${issue.values.join(" | ")}`,
  }),

  FRONTEND_URL: z.url(),
  DATABASE_URL: z.url(),
  REDIS_URL: z.url(),

  SALT_ROUNDS: z.coerce.number<number>(),
  JWT_SECRET: z.string().nonempty(),

  // without a key no email is sent, but signing in with Google still works
  RESEND_API_KEY: z.string().default(""),
  EMAIL_FROM: z.string().default("Bubbly <onboarding@resend.dev>"),
  EMAILS_PER_DAY: z.coerce.number<number>().default(90), // for all users together

  GOOGLE_CLIENT_ID: z.string().nonempty(),
  GOOGLE_REDIRECT_URI: z.url(),
  GOOGLE_CLIENT_SECRET: z.string().nonempty(),
})

const createEnv = (env: NodeJS.ProcessEnv) => {
  // Parse Env
  const result = envSchema.safeParse(env)
  if (!result.success) {
    console.error("Failed to validate Env:", result.error)
    process.exit(1)
  }
  return result.data
}

// export safelyParsed env object
export const env = createEnv(process.env)
