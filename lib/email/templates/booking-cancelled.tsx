import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button,
} from "@react-email/components"
import * as React from "react"

interface BookingCancelledEmailProps {
  customerName: string
  bookingCode: string
  activityName: string
  cancelReason?: string
  refundAmount?: string
}

export const BookingCancelledEmail = ({
  customerName, bookingCode, activityName, cancelReason, refundAmount,
}: BookingCancelledEmailProps) => (
  <Html>
    <Head />
    <Preview>Booking Cancellation: {bookingCode}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>Booking Cancelled</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>Your booking for {activityName} ({bookingCode}) has been cancelled.</Text>
          
          {cancelReason && (
            <Section style={reasonBox}>
              <Text style={reasonLabel}>Reason for cancellation:</Text>
              <Text style={reasonText}>{cancelReason}</Text>
            </Section>
          )}

          {refundAmount && (
            <Text style={text}>A refund of <strong>{refundAmount}</strong> has been initiated and will reflect in your account within 5-7 business days.</Text>
          )}

          <Section style={ctaSection}>
            <Text style={text}>We hope to see you another time!</Text>
            <Button
              style={button}
              href="https://highoctane.in/activities"
            >
              Book Again
            </Button>
          </Section>
          
          <Hr style={hr} />
          <Text style={footerText}>Questions? Contact us at support@highoctane.in</Text>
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

const heroText = {
  color: "#FF3D00",
  fontSize: "24px",
  textAlign: "center" as const,
  margin: "32px 0",
}

const section = {
  padding: "0 32px",
}

const text = {
  color: "#FFFFFF",
  fontSize: "16px",
  lineHeight: "26px",
}

const reasonBox = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "16px",
  margin: "24px 0",
  border: "1px solid #333",
}

const reasonLabel = {
  color: "#A0A0A0",
  fontSize: "14px",
  margin: "0 0 4px",
}

const reasonText = {
  color: "#FFFFFF",
  fontSize: "16px",
  margin: "0",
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
  margin: "16px auto 0",
}

const hr = {
  borderColor: "#333",
  margin: "20px 0",
}

const footerText = {
  color: "#A0A0A0",
  fontSize: "12px",
  textAlign: "center" as const,
}
