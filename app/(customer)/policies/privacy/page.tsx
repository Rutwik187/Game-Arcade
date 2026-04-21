import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | High Octane",
  description: "Learn how High Octane Sports Arena collects, uses, and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-background pt-8 md:pt-12 pb-16 md:pb-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto prose prose-invert prose-headings:font-display prose-headings:uppercase prose-p:font-body">
        <h1 className="text-4xl md:text-5xl font-black text-foreground">
          Privacy <span className="text-primary">Policy</span>
        </h1>

        <h2>1. Information We Collect</h2>
        <p>We collect information you provide when booking activities, creating an account, or contacting us, including: name, email, phone number, and payment details.</p>

        <h2>2. How We Use Your Information</h2>
        <ul>
          <li>Process and manage your bookings</li>
          <li>Send booking confirmations and QR codes</li>
          <li>Communicate about promotions and offers (with your consent)</li>
          <li>Improve our services and user experience</li>
        </ul>

        <h2>3. Data Security</h2>
        <p>We implement industry-standard security measures to protect your data. Payment processing is handled by Razorpay, a PCI-DSS compliant payment gateway. We do not store your card details.</p>

        <h2>4. Third-Party Services</h2>
        <p>We use the following third-party services: Razorpay (payments), Resend (emails), and Google Analytics (website analytics). Each has their own privacy policies governing data use.</p>

        <h2>5. Cookies</h2>
        <p>We use session cookies for authentication and essential site functionality. No tracking cookies are used without your explicit consent.</p>

        <h2>6. Your Rights</h2>
        <p>You have the right to access, correct, or delete your personal data. Contact us at privacy@highoctane.in for any data-related requests.</p>

        <h2>7. Contact</h2>
        <p>For privacy-related questions, reach us at info@highoctane.in or +91 86000 63778.</p>

        <p className="text-muted-foreground text-sm">Last updated: March 2026</p>
      </div>
    </div>
  );
}
