// lib/db/app-schema.ts
import {
  pgTable, text, integer, boolean, timestamp,
  decimal, pgEnum, uniqueIndex, index, uuid,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

// ─── ENUMS ────────────────────────────────────────────────────────────────────

export const activityTypeEnum = pgEnum("activity_type", [
  "go_karting", "bowling", "paintball",
])

export const bookingStatusEnum = pgEnum("booking_status", [
  "pending",    // Created, payment pending or awaiting admin confirm
  "confirmed",  // Admin confirmed — customer is good to arrive
  "used",       // Customer arrived, QR scanned at venue
  "cancelled",  // Cancelled by admin or customer
  "expired",    // Booking date passed, never used
])

export const paymentStatusEnum = pgEnum("payment_status", [
  "pending", "paid", "refunded", "failed",
])

export const slotDayTypeEnum = pgEnum("slot_day_type", [
  "weekday", "weekend", "peak",
])

export const giftCardStatusEnum = pgEnum("gift_card_status", [
  "active", "redeemed", "expired",
])

// ─── ACTIVITIES ───────────────────────────────────────────────────────────────

export const activities = pgTable("activities", {
  id:          uuid("id").primaryKey().defaultRandom(),
  slug:        text("slug").notNull().unique(),
  type:        activityTypeEnum("type").notNull(),
  name:        text("name").notNull(),
  description: text("description").notNull(),
  shortDesc:   text("short_desc").notNull(),
  minPlayers:  integer("min_players").default(1).notNull(),
  maxPlayers:  integer("max_players").notNull(),
  minAge:      integer("min_age").default(0).notNull(),
  durationMin: integer("duration_min").notNull(),
  difficulty:  text("difficulty").notNull(),
  rules:       text("rules").notNull(),   // JSON: string[]
  isActive:    boolean("is_active").default(true).notNull(),
  sortOrder:   integer("sort_order").default(0),
  createdAt:   timestamp("created_at").defaultNow().notNull(),
  updatedAt:   timestamp("updated_at").defaultNow().notNull(),
})

// ─── PRICING ──────────────────────────────────────────────────────────────────

export const pricing = pgTable("pricing", {
  id:             uuid("id").primaryKey().defaultRandom(),
  activityId:     uuid("activity_id").notNull()
    .references(() => activities.id, { onDelete: "cascade" }),
  label:          text("label").notNull(),         // "Morning" | "Afternoon" | "Peak Evening"
  startTime:      text("start_time").notNull(),    // "09:00"
  endTime:        text("end_time").notNull(),       // "12:00"
  dayType:        slotDayTypeEnum("day_type").notNull(),
  pricePerPerson: decimal("price_per_person", { precision: 10, scale: 2 }).notNull(),
  isActive:       boolean("is_active").default(true).notNull(),
  updatedAt:      timestamp("updated_at").defaultNow().notNull(),
}, (t) => ({
  uniqIdx: uniqueIndex("pricing_uniq_idx").on(t.activityId, t.dayType, t.startTime),
}))

// ─── TIME SLOTS ───────────────────────────────────────────────────────────────

export const timeSlots = pgTable("time_slots", {
  id:          uuid("id").primaryKey().defaultRandom(),
  activityId:  uuid("activity_id").notNull()
    .references(() => activities.id, { onDelete: "cascade" }),
  startTime:   text("start_time").notNull(),    // "10:00"
  endTime:     text("end_time").notNull(),       // "11:00"
  maxCapacity: integer("max_capacity").notNull(),
  dayType:     slotDayTypeEnum("day_type").notNull(),
  isActive:    boolean("is_active").default(true).notNull(),
})

// ─── SLOT BLOCKS ─────────────────────────────────────────────────────────────

export const slotBlocks = pgTable("slot_blocks", {
  id:          uuid("id").primaryKey().defaultRandom(),
  timeSlotId:  uuid("time_slot_id").notNull()
    .references(() => timeSlots.id, { onDelete: "cascade" }),
  blockedDate: text("blocked_date").notNull(),   // "YYYY-MM-DD"
  reason:      text("reason"),
  blockedBy:   text("blocked_by"),               // references user.id from auth-schema
  createdAt:   timestamp("created_at").defaultNow().notNull(),
})

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────

export const bookings = pgTable("bookings", {
  id:             uuid("id").primaryKey().defaultRandom(),
  bookingCode:    text("booking_code").notNull().unique(),  // "HO-2024-XXXXXXXX"
  qrData:         text("qr_data").notNull(),                // JSON for QR 

  activityId:     uuid("activity_id").notNull()
    .references(() => activities.id),
  timeSlotId:     uuid("time_slot_id").notNull()
    .references(() => timeSlots.id),
  bookingDate:    text("booking_date").notNull(),           // "YYYY-MM-DD"

  userId:         text("user_id"),                          // references user.id (nullable)
  customerName:   text("customer_name").notNull(),
  customerEmail:  text("customer_email").notNull(),
  customerPhone:  text("customer_phone").notNull(),

  playerCount:    integer("player_count").notNull(),
  specialRequests: text("special_requests"),

  pricePerPerson: decimal("price_per_person", { precision: 10, scale: 2 }).notNull(),
  subtotal:       decimal("subtotal",         { precision: 10, scale: 2 }).notNull(),
  discountAmount: decimal("discount_amount",  { precision: 10, scale: 2 }).default("0"),
  totalAmount:    decimal("total_amount",     { precision: 10, scale: 2 }).notNull(),

  giftCardCode:   text("gift_card_code"),
  couponCode:     text("coupon_code"),

  status:         bookingStatusEnum("status").default("pending").notNull(),
  paymentStatus:  paymentStatusEnum("payment_status").default("pending").notNull(),

  confirmedBy:    text("confirmed_by"),     // references user.id
  confirmedAt:    timestamp("confirmed_at"),
  usedAt:         timestamp("used_at"),
  cancelledAt:    timestamp("cancelled_at"),
  cancelReason:   text("cancel_reason"),

  createdAt:      timestamp("created_at").defaultNow().notNull(),
  updatedAt:      timestamp("updated_at").defaultNow().notNull(),
}, (t) => ({
  dateIdx:    index("booking_date_idx").on(t.bookingDate),
  statusIdx:  index("booking_status_idx").on(t.status),
  emailIdx:   index("booking_email_idx").on(t.customerEmail),
  slotDateIdx: index("booking_slot_date_idx").on(t.timeSlotId, t.bookingDate),
}))

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────

export const payments = pgTable("payments", {
  id:                  uuid("id").primaryKey().defaultRandom(),
  bookingId:           uuid("booking_id").notNull()
    .references(() => bookings.id, { onDelete: "cascade" }),

  razorpayOrderId:     text("razorpay_order_id"),
  razorpayPaymentId:   text("razorpay_payment_id"),
  razorpaySignature:   text("razorpay_signature"),

  amount:              decimal("amount",        { precision: 10, scale: 2 }).notNull(),
  currency:            text("currency").default("INR").notNull(),
  status:              paymentStatusEnum("status").default("pending").notNull(),

  refundId:            text("refund_id"),
  refundAmount:        decimal("refund_amount", { precision: 10, scale: 2 }),
  refundedAt:          timestamp("refunded_at"),
  refundReason:        text("refund_reason"),

  isMocked:            boolean("is_mocked").default(true).notNull(),

  createdAt:           timestamp("created_at").defaultNow().notNull(),
  updatedAt:           timestamp("updated_at").defaultNow().notNull(),
})

// ─── GIFT CARDS ───────────────────────────────────────────────────────────────

export const giftCards = pgTable("gift_cards", {
  id:                  uuid("id").primaryKey().defaultRandom(),
  code:                text("code").notNull().unique(),   // "HO-GIFT-XXXXXXXX"

  originalAmount:      decimal("original_amount",  { precision: 10, scale: 2 }).notNull(),
  remainingAmount:     decimal("remaining_amount", { precision: 10, scale: 2 }).notNull(),

  purchasedByUserId:   text("purchased_by_user_id"),     
  purchasedByEmail:    text("purchased_by_email").notNull(),
  purchasedByName:     text("purchased_by_name").notNull(),

  recipientEmail:      text("recipient_email").notNull(),
  recipientName:       text("recipient_name").notNull(),
  personalMessage:     text("personal_message"),

  status:              giftCardStatusEnum("status").default("active").notNull(),

  redeemedByBookingId: uuid("redeemed_by_booking_id")
    .references(() => bookings.id),
  redeemedAt:          timestamp("redeemed_at"),

  expiresAt:           timestamp("expires_at").notNull(),     // 1 year from purchase
  paymentStatus:       paymentStatusEnum("payment_status").default("pending").notNull(),

  createdAt:           timestamp("created_at").defaultNow().notNull(),
})

// ─── COMBOS / OFFERS ─────────────────────────────────────────────────────────

export const combos = pgTable("combos", {
  id:                 uuid("id").primaryKey().defaultRandom(),
  name:               text("name").notNull(),
  description:        text("description").notNull(),
  originalPrice:      decimal("original_price",    { precision: 10, scale: 2 }).notNull(),
  discountedPrice:    decimal("discounted_price",   { precision: 10, scale: 2 }).notNull(),
  discountPercent:    integer("discount_percent").notNull(),
  activitiesIncluded: text("activities_included").notNull(),  // JSON: string[]
  isActive:           boolean("is_active").default(true).notNull(),
  validUntil:         timestamp("valid_until"),
  sortOrder:          integer("sort_order").default(0),
  createdAt:          timestamp("created_at").defaultNow().notNull(),
})

// ─── COUPONS ─────────────────────────────────────────────────────────────────

export const coupons = pgTable("coupons", {
  id:             uuid("id").primaryKey().defaultRandom(),
  code:           text("code").notNull().unique(),
  discountType:   text("discount_type").notNull(),    // "percentage" | "fixed"
  discountValue:  decimal("discount_value",  { precision: 10, scale: 2 }).notNull(),
  minOrderAmount: decimal("min_order_amount",{ precision: 10, scale: 2 }),
  maxDiscount:    decimal("max_discount",    { precision: 10, scale: 2 }),
  usageLimit:     integer("usage_limit"),
  usedCount:      integer("used_count").default(0).notNull(),
  isActive:       boolean("is_active").default(true).notNull(),
  expiresAt:      timestamp("expires_at"),
  createdAt:      timestamp("created_at").defaultNow().notNull(),
})

// ─── RELATIONS ────────────────────────────────────────────────────────────────

export const activitiesRelations = relations(activities, ({ many }) => ({
  pricing:   many(pricing),
  timeSlots: many(timeSlots),
  bookings:  many(bookings),
}))

export const pricingRelations = relations(pricing, ({ one }) => ({
  activity: one(activities, { fields: [pricing.activityId], references: [activities.id] }),
}))

export const timeSlotsRelations = relations(timeSlots, ({ one, many }) => ({
  activity:   one(activities,  { fields: [timeSlots.activityId], references: [activities.id] }),
  slotBlocks: many(slotBlocks),
  bookings:   many(bookings),
}))

export const bookingsRelations = relations(bookings, ({ one }) => ({
  activity: one(activities, { fields: [bookings.activityId], references: [activities.id] }),
  timeSlot: one(timeSlots,  { fields: [bookings.timeSlotId], references: [timeSlots.id] }),
  payment:  one(payments,   { fields: [bookings.id],         references: [payments.bookingId] }),
}))
