import {
  Body, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Img,
} from "@react-email/components"
import * as React from "react"

interface OrderLineItem {
  activityName: string
  packageLabel: string
  bookingCode: string
  bookingDate: string
  playerCount: number
  subtotal: string
  qrCodeUrl: string
}

interface OrderConfirmationEmailProps {
  customerName: string
  orderCode: string
  items: OrderLineItem[]
  subtotal: string
  couponCode?: string | null
  couponDiscount?: string | null
  giftCardDiscount?: string | null
  totalAmount: string
}

export const OrderConfirmationEmail = ({
  customerName, orderCode, items,
  subtotal, couponCode, couponDiscount, giftCardDiscount, totalAmount,
}: OrderConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>Your High Octane order confirmation: {orderCode}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>
            Thank you for your purchase! Your order <strong>{orderCode}</strong> has been confirmed and payment received successfully.
          </Text>

          {/* --- Per-booking cards with QR codes --- */}
          {items.map((item, i) => (
            <Section key={i} style={card}>
              <Text style={bookingCodeText}>{item.bookingCode}</Text>
              <Hr style={hr} />

              <Section style={details}>
                <Text style={detailItem}><strong>Activity:</strong> {item.activityName}</Text>
                <Text style={detailItem}><strong>Package:</strong> {item.packageLabel}</Text>
                <Text style={detailItem}><strong>Date:</strong> {item.bookingDate}</Text>
                <Text style={detailItem}><strong>Players:</strong> {item.playerCount}</Text>
                <Text style={detailItem}><strong>Amount:</strong> {item.subtotal}</Text>
              </Section>

              <Section style={qrSection}>
                <Text style={qrLabel}>Scan this QR code at the venue:</Text>
                <Img
                  src={item.qrCodeUrl}
                  width="200"
                  height="200"
                  alt={`QR Code for ${item.bookingCode}`}
                  style={qrImage}
                />
              </Section>
            </Section>
          ))}

          {/* --- Order total summary --- */}
          <Section style={summaryCard}>
            <Text style={summaryTitle}>Order Summary</Text>
            <Hr style={hr} />

            <Text style={summaryLine}>
              Subtotal: <span style={summaryValue}>₹{subtotal}</span>
            </Text>

            {couponCode && couponDiscount && Number(couponDiscount) > 0 && (
              <Text style={discountLine}>
                Coupon ({couponCode}): <span style={summaryValue}>-₹{couponDiscount}</span>
              </Text>
            )}

            {giftCardDiscount && Number(giftCardDiscount) > 0 && (
              <Text style={discountLine}>
                Gift Card: <span style={summaryValue}>-₹{giftCardDiscount}</span>
              </Text>
            )}

            <Hr style={hr} />
            <Text style={totalLine}>
              Total Paid: <span style={totalValue}>₹{totalAmount}</span>
            </Text>
          </Section>

          <Section style={infoBox}>
            <Heading as="h3" style={subHeading}>Important Information</Heading>
            <Text style={infoText}>
              • Show the QR code(s) above at the venue on your visit day.
            </Text>
            <Text style={infoText}>
              • For any changes or cancellations, please contact us at least 24 hours in advance.
            </Text>
            <Text style={infoText}>
              • Arrive 15 minutes before your scheduled time for check-in.
            </Text>
          </Section>

          <Hr style={hr} />
          <Text style={footerText}>
            High Octane | Support: info@highoctane.in
          </Text>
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
  fontSize: "32px",
  fontWeight: "bold",
  margin: "0",
  letterSpacing: "2px",
}

const section = {
  padding: "0 32px",
}

const text = {
  color: "#FFFFFF",
  fontSize: "16px",
  lineHeight: "26px",
}

const card = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 0",
  border: "1px solid #333",
}

const bookingCodeText = {
  color: "#FF3D00",
  fontSize: "20px",
  fontWeight: "bold",
  fontFamily: "monospace",
  textAlign: "center" as const,
  margin: "0 0 12px",
}

const details = {
  marginTop: "12px",
}

const detailItem = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "6px 0",
}

const qrSection = {
  textAlign: "center" as const,
  margin: "20px 0 4px",
}

const qrLabel = {
  textAlign: "center" as const,
  color: "#A0A0A0",
  fontSize: "13px",
  margin: "0 0 8px",
}

const qrImage = {
  margin: "8px auto",
  border: "8px solid #FFFFFF",
  borderRadius: "4px",
}

const summaryCard = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "20px 24px",
  margin: "24px 0",
  border: "1px solid #333",
}

const summaryTitle = {
  color: "#FF3D00",
  fontSize: "14px",
  fontWeight: "bold",
  textTransform: "uppercase" as const,
  letterSpacing: "1.5px",
  margin: "0 0 8px",
}

const summaryLine = {
  color: "#A0A0A0",
  fontSize: "14px",
  margin: "6px 0",
}

const discountLine = {
  color: "#4CAF50",
  fontSize: "14px",
  margin: "6px 0",
}

const totalLine = {
  color: "#FFFFFF",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "8px 0 0",
}

const summaryValue = {
  fontFamily: "monospace",
  fontWeight: "bold" as const,
}

const totalValue = {
  fontFamily: "monospace",
  fontWeight: "bold" as const,
  color: "#FF3D00",
}

const infoBox = {
  border: "1px solid #FF3D00",
  borderRadius: "8px",
  padding: "16px",
  margin: "24px 0",
}

const subHeading = {
  color: "#FF3D00",
  fontSize: "18px",
  margin: "0 0 12px",
}

const infoText = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "4px 0",
}

const hr = {
  borderColor: "#333",
  margin: "16px 0",
}

const footerText = {
  color: "#A0A0A0",
  fontSize: "12px",
  textAlign: "center" as const,
}
