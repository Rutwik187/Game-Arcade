import { Resend } from "resend"
import { env } from "@/lib/env"
import type { ReactElement } from "react"

const resend = new Resend(env.RESEND_API_KEY)

export async function sendEmail({
  to, subject, react, from,
}: {
  to:       string | string[]
  subject:  string
  react:    ReactElement
  from?:    string
}) {
  const { error } = await resend.emails.send({
    from:  from ?? `${env.RESEND_FROM_NAME} <${env.RESEND_FROM_EMAIL}>`,
    to:    Array.isArray(to) ? to : [to],
    subject,
    react,
  })
  if (error) throw new Error(`Resend error: ${error.message}`)
}
