import { createEnv } from "@t3-oss/env-nextjs"
import { z } from "zod"

export const env = createEnv({
  skipValidation: !!process.env.SKIP_ENV_VALIDATION || process.env.NODE_ENV === "test",
  server: {
    DATABASE_URL:        z.string().url(),
    BETTER_AUTH_SECRET:  z.string().min(32),
    BETTER_AUTH_URL:     z.string().url(),
    RESEND_API_KEY:      z.string().startsWith("re_"),
    RESEND_FROM_EMAIL:   z.string().email(),
    RESEND_FROM_NAME:    z.string(),
    RAZORPAY_KEY_ID:     z.string(),
    RAZORPAY_KEY_SECRET: z.string(),
    RAZORPAY_WEBHOOK_SECRET: z.string(),
    GOOGLE_CLIENT_ID:    z.string(),
    GOOGLE_CLIENT_SECRET: z.string(),
  },
  client: {
    NEXT_PUBLIC_APP_URL:         z.string().url(),
    NEXT_PUBLIC_APP_NAME:        z.string(),
    NEXT_PUBLIC_RAZORPAY_KEY_ID: z.string(),
  },
  runtimeEnv: {
    DATABASE_URL:                process.env.DATABASE_URL,
    BETTER_AUTH_SECRET:          process.env.BETTER_AUTH_SECRET,
    BETTER_AUTH_URL:             process.env.BETTER_AUTH_URL,
    RESEND_API_KEY:              process.env.RESEND_API_KEY,
    RESEND_FROM_EMAIL:           process.env.RESEND_FROM_EMAIL,
    RESEND_FROM_NAME:            process.env.RESEND_FROM_NAME,
    RAZORPAY_KEY_ID:             process.env.RAZORPAY_KEY_ID,
    RAZORPAY_KEY_SECRET:         process.env.RAZORPAY_KEY_SECRET,
    RAZORPAY_WEBHOOK_SECRET:     process.env.RAZORPAY_WEBHOOK_SECRET,
    GOOGLE_CLIENT_ID:            process.env.GOOGLE_CLIENT_ID,
    GOOGLE_CLIENT_SECRET:        process.env.GOOGLE_CLIENT_SECRET,
    NEXT_PUBLIC_APP_URL:         process.env.NEXT_PUBLIC_APP_URL,
    NEXT_PUBLIC_APP_NAME:        process.env.NEXT_PUBLIC_APP_NAME,
    NEXT_PUBLIC_RAZORPAY_KEY_ID: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID,
  },
})
