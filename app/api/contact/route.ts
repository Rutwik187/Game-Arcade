import { apiSuccess, apiError } from "@/lib/api-response"
import { sendEmail } from "@/lib/email"
import { ContactInquiryEmail } from "@/lib/email/templates"
import { z } from "zod"
import { db } from "@/lib/db"
import { leads } from "@/lib/db/app-schema"

const contactSchema = z.object({
  name: z.string().min(1, "Name is required"),
  email: z.string().email("Invalid email address"),
  phone: z.string().optional(),
  enquiryType: z.enum(["Normal Enquiry", "Birthday Party", "Kitty Party", "Corporate Party"]),
  message: z.string().min(1, "Message is required"),
})

export async function POST(req: Request) {
  try {
    const body = await req.json()
    const result = contactSchema.safeParse(body)

    if (!result.success) {
      return apiError("Validation failed", 400, result.error.flatten())
    }

    const { name, email, phone, enquiryType, message } = result.data

    // Save to database
    await db.insert(leads).values({
      name,
      email,
      phone: phone || null,
      enquiryType,
      message,
      status: "pending",
    })

    await sendEmail({
      to: "info@highoctane.in",
      subject: `New Inquiry: ${enquiryType} from ${name}`,
      react: ContactInquiryEmail({
        name,
        email,
        phone,
        enquiryType,
        message,
      }),
    })

    return apiSuccess({ message: "Inquiry sent successfully" })
  } catch (error: any) {
    console.error("Contact API error:", error)
    return apiError(error.message || "Failed to send inquiry", 500)
  }
}
