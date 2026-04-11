import {
  Body, Container, Head, Heading, Hr, Html,
  Preview, Section, Text, Link, Img, Row, Column,
} from "@react-email/components"
import * as React from "react"

interface BookingConfirmationEmailProps {
  customerName:    string
  bookingCode:    string
  activityName:   string
  bookingDate:    string
  selectedOption: string
  playerCount:    number
  totalAmount:    string
  qrCodeUrl:      string
  instructions:   string[]
}

export const BookingConfirmationEmail = ({
  customerName, bookingCode, activityName, bookingDate,
  selectedOption, playerCount, totalAmount, qrCodeUrl, instructions,
}: BookingConfirmationEmailProps) => (
  <Html>
    <Head />
    <Preview>Your High Octane booking confirmation: {bookingCode}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Text style={text}>Hi {customerName},</Text>
          <Text style={text}>Your adventure is booked! Here are your details:</Text>
          
          <Section style={card}>
            <Text style={code}>{bookingCode}</Text>
            <Hr style={hr} />
            <Section style={details}>
              <Text style={detailItem}><strong>Activity:</strong> {activityName}</Text>
              <Text style={detailItem}><strong>Date:</strong> {bookingDate}</Text>
              <Text style={detailItem}><strong>Package:</strong> {selectedOption}</Text>
              <Text style={detailItem}><strong>Players:</strong> {playerCount}</Text>
              <Text style={detailItem}><strong>Total:</strong> {totalAmount}</Text>
            </Section>
          </Section>

          <Section style={qrSection}>
            <Text style={textAlignCenter}>Scan this QR code at the venue:</Text>
            <Img src={qrCodeUrl} width="200" height="200" alt="Booking QR Code" style={qrImage} />
          </Section>

          {instructions && instructions.length > 0 && (
            <Section style={instructionBox}>
              <Heading as="h3" style={subHeading}>Important Instructions</Heading>
              {instructions.map((inst, i) => (
                <Text key={i} style={instructionText}>• {inst}</Text>
              ))}
            </Section>
          )}

          <Hr style={hr} />
          <Text style={footerText}>
            Venue: Sector 17, Gurgaon | Support: bookings@highoctane.in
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

const code = {
  color: "#FF3D00",
  fontSize: "24px",
  fontWeight: "bold",
  fontFamily: "monospace",
  textAlign: "center" as const,
  margin: "0 0 16px",
}

const details = {
  marginTop: "16px",
}

const detailItem = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "8px 0",
}

const qrSection = {
  textAlign: "center" as const,
  margin: "32px 0",
}

const textAlignCenter = {
  textAlign: "center" as const,
  color: "#A0A0A0",
  fontSize: "14px",
}

const qrImage = {
  margin: "16px auto",
  border: "8px solid #FFFFFF",
  borderRadius: "4px",
}

const instructionBox = {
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

const instructionText = {
  color: "#FFFFFF",
  fontSize: "14px",
  margin: "4px 0",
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
