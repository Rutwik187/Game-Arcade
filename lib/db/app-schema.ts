// lib/db/app-schema.ts
import {
  pgTable, text, integer, boolean, timestamp,
  decimal, pgEnum, uniqueIndex, index, uuid,
} from "drizzle-orm/pg-core"
import { relations } from "drizzle-orm"

// ─── ENUMS ────────────────────────────────────────────────────────────────────

export const activityTypeEnum = pgEnum("activity_type", [
  "go_karting", "bowling", "paintball", "vr_multiplayer", "carnival",
])

export const pricingTypeEnum = pgEnum("pricing_type", [
  "per_person", "per_package", "per_laps", "per_minutes"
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

export const giftCardStatusEnum = pgEnum("gift_card_status", [
  "active", "depleted", "expired", "cancelled",
])

export const leadStatusEnum = pgEnum("lead_status", [
  "pending",
  "contacted",
  "closed",
])

// ─── LEADS ────────────────────────────────────────────────────────────────────

export const leads = pgTable("leads", {
  id:          uuid("id").primaryKey().defaultRandom(),
  name:        text("name").notNull(),
  email:       text("email").notNull(),
  phone:       text("phone"),
  enquiryType: text("enquiry_type").notNull(),
  message:     text("message").notNull(),
  status:      leadStatusEnum("status").default("pending").notNull(),
  createdAt:   timestamp("created_at").defaultNow().notNull(),
  updatedAt:   timestamp("updated_at").defaultNow().notNull(),
})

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
  image:       text("image"),
  rules:       text("rules").notNull(),   // JSON: string[]
  isActive:    boolean("is_active").default(true).notNull(),
  sortOrder:   integer("sort_order").default(0),
  createdAt:   timestamp("created_at").defaultNow().notNull(),
  updatedAt:   timestamp("updated_at").defaultNow().notNull(),
})

// ─── PRICING (GAME SPECIFIC) ─────────────────────────────────────────────────

export const gamePricing = pgTable("game_pricing", {
  id:              uuid("id").primaryKey().defaultRandom(),
  activityId:      uuid("activity_id").notNull()
    .references(() => activities.id, { onDelete: "cascade" }),
  label:           text("label").notNull(),         // e.g., "50 Pallets / 25 min"
  pricingType:     pricingTypeEnum("pricing_type").notNull(),
  price:           decimal("price", { precision: 10, scale: 2 }).notNull(),
  quantity:        integer("quantity"),             // Pallets, Laps, etc.
  durationMinutes: integer("duration_minutes"),
  description:     text("description"),
  isActive:        boolean("is_active").default(true).notNull(),
  isMostPopular:   boolean("is_most_popular").default(false).notNull(),
  isDeleted:       boolean("is_deleted").default(false).notNull(),
  sortOrder:       integer("sort_order").default(0),
  createdAt:       timestamp("created_at").defaultNow().notNull(),
  updatedAt:       timestamp("updated_at").defaultNow().notNull(),
})

// ─── ORDERS (groups bookings from a single checkout) ──────────────────────

export const orders = pgTable("orders", {
  id:              uuid("id").primaryKey().defaultRandom(),
  orderCode:       text("order_code").notNull().unique(),  // "HO-ORD-XXXXXXXX"

  userId:          text("user_id"),
  customerName:    text("customer_name").notNull(),
  customerEmail:   text("customer_email").notNull(),
  customerPhone:   text("customer_phone").notNull(),

  subtotal:        decimal("subtotal",        { precision: 10, scale: 2 }).notNull(),
  couponCode:      text("coupon_code"),
  couponDiscount:  decimal("coupon_discount", { precision: 10, scale: 2 }).default("0"),
  giftCardCode:    text("gift_card_code"),
  giftCardDiscount:decimal("gift_card_discount",{ precision: 10, scale: 2 }).default("0"),
  totalAmount:     decimal("total_amount",    { precision: 10, scale: 2 }).notNull(),

  status:          text("status").default("pending").notNull(), // pending | paid | failed
  createdAt:       timestamp("created_at").defaultNow().notNull(),
  updatedAt:       timestamp("updated_at").defaultNow().notNull(),
})

// ─── BOOKINGS ─────────────────────────────────────────────────────────────────

export const bookings = pgTable("bookings", {
  id:             uuid("id").primaryKey().defaultRandom(),
  bookingCode:    text("booking_code").notNull().unique(),  // "HO-2024-XXXXXXXX"
  qrData:         text("qr_data").notNull(),                // JSON for QR 

  activityId:     uuid("activity_id").notNull()
    .references(() => activities.id),
  pricingOptionId: uuid("pricing_option_id").notNull()
    .references(() => gamePricing.id),
  orderId:        uuid("order_id").references(() => orders.id),
  comboId:        uuid("combo_id")
    .references(() => combos.id, { onDelete: "set null" }),
  selectedOption: text("selected_option").notNull(),        // Snapshot string
  bookingDate:    text("booking_date").notNull(),           // "YYYY-MM-DD"

  userId:         text("user_id"),                          // references user.id (nullable)
  customerName:   text("customer_name").notNull(),
  customerEmail:  text("customer_email").notNull(),
  customerPhone:  text("customer_phone").notNull(),

  playerCount:    integer("player_count").notNull(),
  specialRequests: text("special_requests"),

  unitPrice:      decimal("unit_price", { precision: 10, scale: 2 }).notNull(),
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
  pricingOptionDateIdx: index("booking_pricing_date_idx").on(t.pricingOptionId, t.bookingDate),
}))

// ─── PAYMENTS ─────────────────────────────────────────────────────────────────

export const payments = pgTable("payments", {
  id:                  uuid("id").primaryKey().defaultRandom(),
  bookingId:           uuid("booking_id")
    .references(() => bookings.id, { onDelete: "cascade" }),
  orderId:             uuid("order_id")
    .references(() => orders.id, { onDelete: "cascade" }),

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
  purchaseOrderId:     text("purchase_order_id"),         // Razorpay order ID

  originalAmount:      decimal("original_amount",  { precision: 10, scale: 2 }).notNull(), // Total (Paid + Bonus)
  remainingAmount:     decimal("remaining_amount", { precision: 10, scale: 2 }).notNull(),
  purchasePrice:       decimal("purchase_price",   { precision: 10, scale: 2 }), // Actual paid
  bonusAmount:         decimal("bonus_amount",     { precision: 10, scale: 2 }).default("0"),

  purchasedByUserId:   text("purchased_by_user_id"),     
  purchasedByEmail:    text("purchased_by_email").notNull(),
  purchasedByName:     text("purchased_by_name").notNull(),
  purchasedByPhone:    text("purchased_by_phone"),

  recipientEmail:      text("recipient_email").notNull(),
  recipientName:       text("recipient_name").notNull(),
  recipientPhone:      text("recipient_phone"),
  personalMessage:     text("personal_message"),

  status:              giftCardStatusEnum("status").default("active").notNull(),

  expiresAt:           timestamp("expires_at").notNull(),     // 1 year from purchase
  paymentStatus:       paymentStatusEnum("payment_status").default("pending").notNull(),

  createdAt:           timestamp("created_at").defaultNow().notNull(),
})

// ─── GIFT CARD BONUS CONFIGS ───────────────────────────────────────────────────

export const giftCardBonusConfigs = pgTable("gift_card_bonus_configs", {
  id:              uuid("id").primaryKey().defaultRandom(),
  payAmount:       decimal("pay_amount",   { precision: 10, scale: 2 }).notNull(),
  bonusAmount:     decimal("bonus_amount", { precision: 10, scale: 2 }).notNull(),
  label:           text("label").notNull(), // e.g., "Starter", "Pro"
  gradient:        text("gradient"),        // CSS gradient string
  isActive:        boolean("is_active").default(true).notNull(),
  createdAt:       timestamp("created_at").defaultNow().notNull(),
  updatedAt:       timestamp("updated_at").defaultNow().notNull(),
})

// ─── GIFT CARD TRANSACTIONS ───────────────────────────────────────────────────

export const giftCardTransactions = pgTable("gift_card_transactions", {
  id:              uuid("id").primaryKey().defaultRandom(),
  giftCardId:      uuid("gift_card_id").notNull()
    .references(() => giftCards.id, { onDelete: "cascade" }),
  bookingId:       uuid("booking_id")
    .references(() => bookings.id, { onDelete: "set null" }),

  type:            text("type").notNull(), // "redemption", "refund", "adjustment"
  amount:          decimal("amount", { precision: 10, scale: 2 }).notNull(), // Positive amount
  balanceBefore:   decimal("balance_before", { precision: 10, scale: 2 }).notNull(),
  balanceAfter:    decimal("balance_after", { precision: 10, scale: 2 }).notNull(),
  
  description:     text("description"),
  performedBy:     text("performed_by"), // user ID or "system"

  createdAt:       timestamp("created_at").defaultNow().notNull(),
})

// ─── COMBOS / OFFERS ─────────────────────────────────────────────────────────

export const combos = pgTable("combos", {
  id:                 uuid("id").primaryKey().defaultRandom(),
  name:               text("name").notNull(),
  description:        text("description").notNull(),
  originalPrice:      decimal("original_price",    { precision: 10, scale: 2 }).notNull(),
  discountedPrice:    decimal("discounted_price",   { precision: 10, scale: 2 }).notNull(),
  discountPercent:    integer("discount_percent").notNull(),
  /** JSON: [{ activitySlug, pricingOptionId }] — source of truth for bundle lines */
  bundleSpec:         text("bundle_spec").notNull().default("[]"),
  activitiesIncluded: text("activities_included").notNull(),  // JSON: string[] (legacy / display)
  isActive:           boolean("is_active").default(true).notNull(),
  validUntil:         timestamp("valid_until"),
  sortOrder:          integer("sort_order").default(0),
  createdAt:          timestamp("created_at").defaultNow().notNull(),
})

// ─── DAILY OFFERS (Offer of the Day) ─────────────────────────────────────────

export const dailyOffers = pgTable("daily_offers", {
  id:                 uuid("id").primaryKey().defaultRandom(),
  name:               text("name").notNull(),
  tagline:            text("tagline").notNull().default(""),
  description:        text("description").notNull(),
  /** Base-64 encoded data-URI for the offer image (optional). */
  image:              text("image"),
  originalPrice:      decimal("original_price",    { precision: 10, scale: 2 }).notNull(),
  discountedPrice:    decimal("discounted_price",   { precision: 10, scale: 2 }).notNull(),
  discountPercent:    integer("discount_percent").notNull(),
  /** JSON: [{ activitySlug, pricingOptionId }] — same format as combos */
  bundleSpec:         text("bundle_spec").notNull().default("[]"),
  activitiesIncluded: text("activities_included").notNull(),
  /** The date this offer is active for. NULL = every day until validUntil. */
  offerDate:          text("offer_date"),              // "YYYY-MM-DD" or null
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
  gamePricing: many(gamePricing),
  bookings:    many(bookings),
}))

export const gamePricingRelations = relations(gamePricing, ({ one }) => ({
  activity: one(activities, { fields: [gamePricing.activityId], references: [activities.id] }),
}))

export const bookingsRelations = relations(bookings, ({ one, many }) => ({
  activity:      one(activities, { fields: [bookings.activityId], references: [activities.id] }),
  pricingOption: one(gamePricing,  { fields: [bookings.pricingOptionId], references: [gamePricing.id] }),
  order:         one(orders,      { fields: [bookings.orderId], references: [orders.id] }),
  combo:         one(combos,      { fields: [bookings.comboId], references: [combos.id] }),
  payment:       one(payments,   { fields: [bookings.id],         references: [payments.bookingId] }),
  giftCardTransactions: many(giftCardTransactions),
}))

export const combosRelations = relations(combos, ({ many }) => ({
  bookings: many(bookings),
}))

export const ordersRelations = relations(orders, ({ many }) => ({
  bookings: many(bookings),
  payments: many(payments),
}))

export const paymentsRelations = relations(payments, ({ one }) => ({
  booking: one(bookings, { fields: [payments.bookingId], references: [bookings.id] }),
  order:   one(orders,   { fields: [payments.orderId], references: [orders.id] }),
}))

export const giftCardsRelations = relations(giftCards, ({ many }) => ({
  transactions: many(giftCardTransactions),
}))

export const giftCardTransactionsRelations = relations(giftCardTransactions, ({ one }) => ({
  giftCard: one(giftCards, { fields: [giftCardTransactions.giftCardId], references: [giftCards.id] }),
  booking:  one(bookings, { fields: [giftCardTransactions.bookingId], references: [bookings.id] }),
}))
