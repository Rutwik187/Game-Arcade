import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr,
} from "@react-email/components"
import * as React from "react"

interface BookingConfirmedEmailProps {
  customerName: string
  bookingCode: string
  activityName: string
  bookingDate: string
  selectedOption: string
}

export const BookingConfirmedEmail = ({
  customerName, bookingCode, activityName, bookingDate, selectedOption,
}: BookingConfirmedEmailProps) => (
  <Html>
    <Head />
    <Preview>Your High Octane booking is confirmed!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>Your booking is confirmed! 🏁</Heading>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>Good news! Your booking has been confirmed by our team. We're getting everything ready for your arrival.</Text>
          
          <Section style={card}>
            <Text style={detailItem}><strong>Code:</strong> {bookingCode}</Text>
            <Text style={detailItem}><strong>Activity:</strong> {activityName}</Text>
            <Text style={detailItem}><strong>Date:</strong> {bookingDate}</Text>
            <Text style={detailItem}><strong>Package:</strong> {selectedOption}</Text>
          </Section>

          <Text style={text}>Don't forget to keep your QR code ready for scanning at the track.</Text>
          <Text style={text}>See you at the track!</Text>
          
          <Hr style={hr} />
          <Text style={footerText}>High Octane Adventure Park</Text>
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
  color: "#FFFFFF",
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

const card = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "24px",
  margin: "24px 0",
  border: "1px solid #333",
}

const detailItem = {
  color: "#FFFFFF",
  fontSize: "16px",
  margin: "8px 0",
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
