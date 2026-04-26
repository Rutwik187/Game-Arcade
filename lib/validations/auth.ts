import { z } from "zod"

export const signUpSchema = z.object({
  name:     z.string().min(2).max(50),
  email:    z.string().email(),
  password: z.string()
    .min(8, "Minimum 8 characters"),
})

export const signInSchema = z.object({
  email:    z.string().email(),
  password: z.string().min(1, "Password required"),
})

export const resetPasswordSchema = z.object({
  password:        z.string().min(8),
  confirmPassword: z.string(),
}).refine(d => d.password === d.confirmPassword, {
  message: "Passwords do not match",
  path:    ["confirmPassword"],
})

export type SignUpInput        = z.infer<typeof signUpSchema>
export type SignInInput        = z.infer<typeof signInSchema>
export type ResetPasswordInput = z.infer<typeof resetPasswordSchema>
