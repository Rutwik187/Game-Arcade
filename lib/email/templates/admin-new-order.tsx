import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button,
} from "@react-email/components"
import * as React from "react"

interface AdminOrderLineItem {
  activityName: string
  packageLabel: string
  bookingDate: string
  playerCount: number
  subtotal: string
}

interface AdminNewOrderEmailProps {
  orderCode: string
  customerName: string
  customerEmail: string
  customerPhone: string
  items: AdminOrderLineItem[]
  subtotal: string
  couponCode?: string | null
  couponDiscount?: string | null
  giftCardDiscount?: string | null
  totalAmount: string
}

export const AdminNewOrderEmail = ({
  orderCode, customerName, customerEmail, customerPhone,
  items, subtotal, couponCode, couponDiscount, giftCardDiscount, totalAmount,
}: AdminNewOrderEmailProps) => (
  <Html>
    <Head />
    <Preview>New Order Alert: {orderCode} from {customerName}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE ADMIN</Heading>
        </Section>
        <Section style={section}>
          <Heading style={alertText}>💰 New Order Received!</Heading>

          <Section style={card}>
            <Text style={sectionTitle}>Customer Details</Text>
            <Text style={detailItem}><strong>Order:</strong> {orderCode}</Text>
            <Text style={detailItem}><strong>Name:</strong> {customerName}</Text>
            <Text style={detailItem}><strong>Email:</strong> {customerEmail}</Text>
            <Text style={detailItem}><strong>Phone:</strong> {customerPhone}</Text>

            <Hr style={hr} />
            <Text style={sectionTitle}>Order Items</Text>

            {items.map((item, i) => (
              <Section key={i} style={lineItem}>
                <Text style={detailItem}>
                  <strong>{item.activityName}</strong> — {item.packageLabel}
                </Text>
                <Text style={metaText}>
                  Date: {item.bookingDate} | Players: {item.playerCount} | Amount: {item.subtotal}
                </Text>
              </Section>
            ))}

            <Hr style={hr} />
            <Text style={sectionTitle}>Payment Summary</Text>
            <Text style={detailItem}><strong>Subtotal:</strong> ₹{subtotal}</Text>

            {couponCode && couponDiscount && Number(couponDiscount) > 0 && (
              <Text style={discountItem}><strong>Coupon ({couponCode}):</strong> -₹{couponDiscount}</Text>
            )}

            {giftCardDiscount && Number(giftCardDiscount) > 0 && (
              <Text style={discountItem}><strong>Gift Card:</strong> -₹{giftCardDiscount}</Text>
            )}

            <Text style={totalItem}><strong>Total Paid:</strong> ₹{totalAmount}</Text>
          </Section>

          <Section style={ctaSection}>
            <Button
              style={button}
              href="https://highoctane.in/admin/bookings"
            >
              View in Dashboard
            </Button>
          </Section>

        </Section>
      </Container>
    </Body>
  </Html>
)

const main = {
  backgroundColor: "#0A0A0A",
  fontFamily: '-apple-system,BlinkMacSystemFont,"Segoe UI",Roboto,Oxygen-Sans,Ubuntu,Cantarell,"Helvetica Neue",sans-serif',
}

const container = {
  margin: "0 auto",
  padding: "20px 0 48px",
  width: "580px",
}

const header = {
  padding: "32px",
  textAlign: "center" as const,
}

const heading = {
  color: "#FF3D00",
  fontSize: "24px",
  fontWeight: "bold",
  margin: "0",
  letterSpacing: "1px",
}

const alertText = {
  color: "#FFFFFF",
  fontSize: "20px",
  textAlign: "center" as const,
  margin: "24px 0",
}

const section = {
  padding: "0 32px",
}

const card = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "20px",
  margin: "20px 0",
  border: "1px solid #333",
}

const sectionTitle = {
  color: "#FF3D00",
  fontSize: "12px",
  fontWeight: "bold",
  textTransform: "uppercase" as const,
  letterSpacing: "1.5px",
  margin: "16px 0 8px",
}

const detailItem = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "6px 0",
}

const metaText = {
  color: "#A0A0A0",
  fontSize: "12px",
  margin: "2px 0 8px",
}

const discountItem = {
  color: "#4CAF50",
  fontSize: "14px",
  margin: "6px 0",
}

const totalItem = {
  color: "#FF3D00",
  fontSize: "16px",
  fontWeight: "bold",
  margin: "12px 0 4px",
}

const lineItem = {
  margin: "4px 0",
  padding: "4px 0",
}

const ctaSection = {
  textAlign: "center" as const,
  margin: "32px 0",
}

const button = {
  backgroundColor: "#FF3D00",
  borderRadius: "4px",
  color: "#FFFFFF",
  fontSize: "16px",
  fontWeight: "bold",
  textDecoration: "none",
  textAlign: "center" as const,
  display: "block",
  padding: "12px 24px",
  margin: "0 auto",
}

const hr = {
  borderColor: "#333",
  margin: "12px 0",
}
