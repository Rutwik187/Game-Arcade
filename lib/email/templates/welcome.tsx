import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button, Row, Column,
} from "@react-email/components"
import * as React from "react"

interface WelcomeEmailProps {
  name: string
}

export const WelcomeEmail = ({ name }: WelcomeEmailProps) => (
  <Html>
    <Head />
    <Preview>Welcome to High Octane, {name}!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>Welcome to the Fast Lane! 🏎️</Heading>
          <Text style={text}>Hi {name},</Text>
          <Text style={text}>We're thrilled to have you join High Octane. Get ready for an adrenaline-fueled adventure!</Text>
          
          <Section style={activitySection}>
            <Heading as="h3" style={subHeading}>Choose Your Adventure</Heading>
            
            <Section style={activityCard}>
                <Text style={activityTitle}>Go-Karting</Text>
                <Text style={activityDesc}>High-speed thrills on our professional track.</Text>
            </Section>

            <Section style={activityCard}>
                <Text style={activityTitle}>Bowling</Text>
                <Text style={activityDesc}>Perfect strikes and fun for the whole family.</Text>
            </Section>

            <Section style={activityCard}>
                <Text style={activityTitle}>Paintball</Text>
                <Text style={activityDesc}>Tactical team combat in our immersive arenas.</Text>
            </Section>
          </Section>

          <Section style={ctaSection}>
            <Button style={button} href="https://highoctane.in/activities">Book Your First Adventure</Button>
          </Section>
          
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

const activitySection = {
  margin: "32px 0",
}

const subHeading = {
  color: "#FF3D00",
  fontSize: "20px",
  margin: "0 0 16px",
}

const activityCard = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "16px",
  margin: "12px 0",
  border: "1px solid #333",
}

const activityTitle = {
  color: "#FFFFFF",
  fontSize: "18px",
  fontWeight: "bold",
  margin: "0 0 4px",
}

const activityDesc = {
  color: "#A0A0A0",
  fontSize: "14px",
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
