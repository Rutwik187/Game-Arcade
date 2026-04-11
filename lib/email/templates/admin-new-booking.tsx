import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button,
} from "@react-email/components"
import * as React from "react"

interface AdminNewBookingEmailProps {
  bookingCode: string
  customerName: string
  customerEmail: string
  customerPhone: string
  activityName: string
  bookingDate: string
  selectedOption: string
  playerCount: number
  totalAmount: string
}

export const AdminNewBookingEmail = ({
  bookingCode, customerName, customerEmail, customerPhone,
  activityName, bookingDate, selectedOption, playerCount, totalAmount,
}: AdminNewBookingEmailProps) => (
  <Html>
    <Head />
    <Preview>New Booking Alert: {bookingCode}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE ADMIN</Heading>
        </Section>
        <Section style={section}>
          <Heading style={alertText}>New Booking Received!</Heading>
          
          <Section style={card}>
            <Text style={detailItem}><strong>Code:</strong> {bookingCode}</Text>
            <Text style={detailItem}><strong>Customer:</strong> {customerName}</Text>
            <Text style={detailItem}><strong>Email:</strong> {customerEmail}</Text>
            <Text style={detailItem}><strong>Phone:</strong> {customerPhone}</Text>
            <Hr style={hr} />
            <Text style={detailItem}><strong>Activity:</strong> {activityName}</Text>
            <Text style={detailItem}><strong>Date:</strong> {bookingDate}</Text>
            <Text style={detailItem}><strong>Package:</strong> {selectedOption}</Text>
            <Text style={detailItem}><strong>Players:</strong> {playerCount}</Text>
            <Text style={detailItem}><strong>Total:</strong> {totalAmount}</Text>
          </Section>

          <Section style={ctaSection}>
            <Button
              style={button}
              href="https://highoctane.in/admin/bookings"
            >
              Confirm in Dashboard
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

const detailItem = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "6px 0",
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
