# Developer Reference & Architecture: High-Octane Sports

This document provides a comprehensive technical reference for the High-Octane Sports application, specifically focusing on the `app` directory and its supporting logic.

---

## I. Core Architecture & Routing

### 1.1 Root Layout & Context

- **Path**: `app/layout.tsx`
- **Purpose**: Initializes the application runtime environment.
- **Context Providers**:
  - `AuthProvider`: Manages Better Auth session state.
  - `QueryProvider`: TanStack Query client for server-state caching.
  - `ThemeProvider`: Handles Dark/Light mode transitions.
  - `Toaster`: Global notification system (using `sonner`).

### 1.2 Route Groups

The application uses Next.js Route Groups to segregate concerns and layouts:

- `(auth)`: Public routes for authentication (`/login`, `/signup`).
- `(customer)`: Customer-facing marketing site and personal dashboard.
- `(admin)`: Management dashboard for operations staff.

### 1.3 Authorization Middleware

Authorization is handled at the edge and per-request using `Better Auth`.

- **Admin Protection**: Routes under `/admin` check for the `admin` role in the user's session metadata.
- **Customer Protection**: Protected customer routes (like `/bookings`) ensure a valid session exists.

---

## II. The Admin Operations Engine `app/(admin)`

### 2.1 QR Scanning Logic (`/admin/scan`)

A mobile-first utility for on-site check-ins.

- **Library**: `html5-qrcode`.
- **Mechanism**:
  1. Captures QR data (JSON or raw string).
  2. Parses JSON to find `bookingCode`.
  3. Verifies code via `GET /api/bookings?code=...`.
  4. Calls `POST /api/bookings/[id]/use` to record arrival.
- **Minute Detail**: Handles UUID check-ins as a fallback for direct database ID scans.

### 2.2 Financial Reporting (`/admin/reports`)

Generates data visualizations and exports.

- **Exports**: Utilizes `xlsx` for Excel and `jspdf` for PDF.
- **Data Source**: Aggregates `payments` and `bookings` tables, calculating revenue minus refunds.

### 2.3 Pricing & Combos

- **Pricing**: Managed via `app/(admin)/admin/pricing`. Updates the `game_pricing` table.
- **Combos**: Utilizes `lib/combo-server.ts`. A "Combo" is a bundle of activities defined in a `bundleSpec` JSON field.
- **Proportional Allocation**: When a combo is sold, the total price is distributed across individual bookings using `allocateProportionalCents` to ensure accurate line-item accounting.

---

## III. The Customer Journey `app/(customer)`

### 3.1 The Booking Lifecycle

1. **Activity Selection**: Data fetched from Sanity (marketing) and the DB (pricing).
2. **Checkout Flow (`/checkout`)**:
  - Collects customer details.
  - Applies Coupons (`coupons` table).
  - Validates Gift Cards (`gift_cards` table).
3. **Payment Execution**:
  - Creates a `pending` order/booking.
  - Initializes Razorpay checkout.
4. **Verification**:
  - `app/api/payments/verify`: Verifies Razorpay signature.
  - Finalizes gift card deductions.
  - Updates status to `confirmed`.

### 3.2 State Management

- **Zustand**: Used for the multi-step booking state on the client.
- **TanStack Query**: Used for fetching real-time availability and user booking history.

---

## IV. API Reference `app/api`

### 4.1 Bookings API (`/api/bookings`)

- **GET**: List bookings for current user or filter by code/email (Admin).
- **POST**: Create a new booking.
  - **Validation**: Zod schema `createBookingSchema`.
  - **Logic**: Calculates subtotal, applies gift card discount (without deducting yet), creates pending records, and sends confirmation emails.

### 4.2 Gift Card API (`/api/gift-cards`)

- **GET /validate**: Checks if a code exists, is active, and has balance.
- **POST /purchase**: Creates a gift card order.
  - **Bonus Logic**: Applies `giftCardBonusConfigs` (e.g., Pay 1k, Get 1.2k).

### 4.3 Payments API (`/api/payments`)

- **POST /verify**:
  - **Signature**: Verifies Razorpay signature.
  - **Gift Card Finalization**: Deducts balance and creates a `giftCardTransactions` record.
  - **Post-Payment**: Uses `next/server` `after()` to trigger emails asynchronously.

---

## V. Key System Explanations

### 5.1 Pricing Engine Logic

The engine supports multiple `pricing_type` enums:

- `per_person`: `unitPrice * playerCount`.
- `per_package` / `per_laps` / `per_minutes`: Flat rates or calculated units.
- **Legacy Fallback**: If a pricing option is deleted, existing bookings retain a snapshot of the price at the time of purchase in the `selectedOption` field.

### 5.2 Async Communication

Emails are sent via `Resend`. To prevent email latency from affecting user experience:

- Booking creation sends emails using non-blocking `.catch()` calls.
- Payment verification uses the `after()` hook to process emails after the HTTP response is sent.