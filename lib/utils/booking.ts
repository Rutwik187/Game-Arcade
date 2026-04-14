import { customAlphabet } from "nanoid"

const alpha = customAlphabet("ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789", 8)

export const generateBookingCode  = () => `HO-${new Date().getFullYear()}-${alpha()}`
export const generateGiftCardCode = () => `HO-GIFT-${alpha()}`
export const generateOrderCode    = () => `HO-ORD-${alpha()}`
export const isBookingEditable    = (status: string) => ["pending", "confirmed"].includes(status)
