import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button,
} from "@react-email/components"
import * as React from "react"

interface PasswordResetEmailProps {
  name: string
  resetUrl: string
}

export const PasswordResetEmail = ({ name, resetUrl }: PasswordResetEmailProps) => (
  <Html>
    <Head />
    <Preview>Reset your High Octane password</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>Password Reset Request</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>We received a request to reset your password. Click the button below to set a new one:</Text>
          
          <Section style={ctaSection}>
            <Button style={button} href={resetUrl}>Reset Password</Button>
            <Text style={expiryText}>This link expires in 30 minutes.</Text>
          </Section>

          <Text style={text}>If you didn't request this, you can safely ignore this email.</Text>
          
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
  margin: "24px 0",
}

const section = {
  padding: "0 32px",
}

const text = {
  color: "#FFFFFF",
  fontSize: "16px",
  lineHeight: "26px",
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
}

const expiryText = {
  color: "#A0A0A0",
  fontSize: "12px",
  marginTop: "12px",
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
