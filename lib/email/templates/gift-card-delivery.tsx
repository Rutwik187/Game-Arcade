import {
  Body, Container, Head, Heading, Html,
  Preview, Section, Text, Hr, Button,
} from "@react-email/components"
import * as React from "react"
import { GIFT_CARD_TERMS, GIFT_CARD_RESTRICTIONS } from "../../constants/gift-cards"

interface GiftCardDeliveryEmailProps {
  recipientName:   string
  senderName:      string
  personalMessage?: string
  code:            string
  amount:          string
  expiresAt:       string
  redeemUrl:       string
  recipientEmail:  string
  recipientPhone:  string
}

export const GiftCardDeliveryEmail = ({
  recipientName, senderName, personalMessage, code, amount, expiresAt, redeemUrl, recipientEmail, recipientPhone
}: GiftCardDeliveryEmailProps) => (
  <Html>
    <Head />
    <Preview>You received a High Octane Gift Card from {senderName}!</Preview>
    <Body style={main}>
      <Container style={container}>
        <Section style={header}>
          <Heading style={heading}>HIGH OCTANE</Heading>
        </Section>
        <Section style={section}>
          <Heading style={heroText}>A Gift for You! 🎁</Heading>
          <Text style={text}>Hi {recipientName},</Text>
          <Text style={text}>{senderName} has sent you a High Octane Gift Card!</Text>
          
          <Section style={giftCard}>
            <Text style={giftAmount}>{amount}</Text>
            <Text style={giftCode}>{code}</Text>

            <Section style={cardholderSection}>
                <Text style={cardholderName}>{recipientName}</Text>
                <Text style={cardholderInfo}>{recipientEmail}</Text>
                <Text style={cardholderInfo}>{recipientPhone}</Text>
            </Section>

            <Text style={expiryText}>Expires: {expiresAt}</Text>
          </Section>

          {personalMessage && (
            <Section style={messageBox}>
              <Text style={messageLabel}>Message from {senderName}:</Text>
              <Text style={messageText}>"{personalMessage}"</Text>
            </Section>
          )}

          <Section style={ctaSection}>
            <Text style={textAlignCenter}>Redeem this code during checkout for your next adventure.</Text>
            <Button style={button} href={redeemUrl}>Book Your Adventure</Button>
          </Section>

          <Section style={restrictionBox}>
            <Text style={restrictionText}>
              <strong>Note:</strong> {GIFT_CARD_RESTRICTIONS.disclaimer}
            </Text>
          </Section>

          <Section style={tncSection}>
            <Text style={tncHeading}>Terms & Conditions</Text>
            <Section>
              {GIFT_CARD_TERMS.map((term, i) => (
                <Text key={i} style={tncItem}>{i + 1}. {term}</Text>
              ))}
            </Section>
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

const giftCard = {
  backgroundColor: "#111111",
  borderRadius: "12px",
  padding: "32px",
  margin: "24px 0",
  border: "2px solid #FF3D00",
  textAlign: "center" as const,
}

const giftAmount = {
  color: "#FFFFFF",
  fontSize: "36px",
  fontWeight: "bold",
  margin: "0 0 8px",
}

const giftCode = {
  color: "#FF3D00",
  fontSize: "24px",
  fontWeight: "bold",
  fontFamily: "monospace",
  letterSpacing: "2px",
  margin: "8px 0",
}

const expiryText = {
  color: "#A0A0A0",
  fontSize: "12px",
  margin: "16px 0 0",
}

const cardholderSection = {
  marginTop: "24px",
  paddingTop: "16px",
  borderTop: "1px solid #333",
  textAlign: "left" as const,
}

const cardholderName = {
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: "bold",
  margin: "0 0 4px",
  textTransform: "uppercase" as const,
  letterSpacing: "1px",
}

const cardholderInfo = {
  color: "#A0A0A0",
  fontSize: "12px",
  margin: "0 0 2px",
  fontFamily: "monospace",
}

const messageBox = {
  backgroundColor: "#111111",
  borderRadius: "8px",
  padding: "16px",
  margin: "24px 0",
  border: "1px solid #333",
}

const messageLabel = {
  color: "#A0A0A0",
  fontSize: "14px",
  margin: "0 0 4px",
}

const messageText = {
  color: "#FFFFFF",
  fontSize: "16px",
  fontStyle: "italic",
  margin: "0",
}

const ctaSection = {
  textAlign: "center" as const,
  margin: "32px 0",
}

const textAlignCenter = {
  textAlign: "center" as const,
  color: "#A0A0A0",
  fontSize: "14px",
  margin: "0 0 16px",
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

const restrictionBox = {
  backgroundColor: "#221100",
  borderRadius: "8px",
  padding: "16px",
  margin: "24px 0",
  border: "1px solid #442200",
}

const restrictionText = {
  color: "#FFCC99",
  fontSize: "12px",
  lineHeight: "18px",
  margin: "0",
}

const tncSection = {
  margin: "40px 0 24px",
}

const tncHeading = {
  color: "#FFFFFF",
  fontSize: "14px",
  fontWeight: "bold",
  textTransform: "uppercase" as const,
  margin: "0 0 12px",
  letterSpacing: "1px",
}

const tncItem = {
  color: "#888888",
  fontSize: "11px",
  lineHeight: "16px",
  margin: "0 0 6px",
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
