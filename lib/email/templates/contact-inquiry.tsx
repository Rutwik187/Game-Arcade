import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr,
} from "@react-email/components"
import * as React from "react"

interface ContactInquiryEmailProps {
  name: string
  email: string
  phone?: string
  enquiryType: string
  message: string
}

export const ContactInquiryEmail = ({
  name, email, phone, enquiryType, message,
}: ContactInquiryEmailProps) => (
  <Html>
    <Head />
    <Preview>New {enquiryType} from {name}</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>New Contact Inquiry 📩</Heading>
          
          <Section style={infoCard}>
            <Text style={labelText}>Enquiry Type</Text>
            <Text style={valueText}>{enquiryType}</Text>
          </Section>

          <Section style={infoCard}>
            <Text style={labelText}>From</Text>
            <Text style={valueText}>{name} ({email})</Text>
            {phone && <Text style={valueText}>Phone: {phone}</Text>}
          </Section>

          <Section style={infoCard}>
            <Text style={labelText}>Message</Text>
            <Text style={messageText}>{message}</Text>
          </Section>
          
          <Hr style={hr} />
          <Text style={footerText}>High Octane Adventure Park - Contact Form System</Text>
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
  margin: "24px 0",
}

const section = {
  padding: "0 32px",
}

const infoCard = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "16px",
  margin: "12px 0",
  border: "1px solid #333",
}

const labelText = {
  color: "#FF3D00",
  fontSize: "12px",
  fontWeight: "bold",
  textTransform: "uppercase" as const,
  margin: "0 0 4px",
  letterSpacing: "1px",
}

const valueText = {
  color: "#FFFFFF",
  fontSize: "16px",
  margin: "0",
}

const messageText = {
  color: "#E0E0E0",
  fontSize: "16px",
  lineHeight: "24px",
  margin: "8px 0 0",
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
