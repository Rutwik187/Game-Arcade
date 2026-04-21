import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | High Octane",
  description: "Read the Terms & Conditions governing your use of High Octane services.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-background pt-8 md:pt-12 pb-16 md:pb-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto prose prose-invert prose-headings:font-display prose-headings:uppercase prose-p:font-body">
        <h1 className="text-4xl md:text-5xl font-black text-foreground">
          Terms <span className="text-primary">&</span> Conditions
        </h1>

        <h2>1. Acceptance of Terms</h2>
        <p>By accessing and using High Octane Sports Arena ("the Venue") and our services, you agree to be bound by these Terms & Conditions. If you do not agree, please do not use our services.</p>

        <h2>2. Booking & Reservations</h2>
        <p>All bookings are subject to availability. A booking is confirmed only after full payment is received. Booking confirmation will be sent via email with a unique QR code that must be presented at entry.</p>

        <h2>3. Age Requirements</h2>
        <p>Minimum age requirements vary by activity and are specified on each activity page. Participants under 18 must have a parent/guardian present. Valid ID may be required for age verification.</p>

        <h2>4. Safety & Conduct</h2>
        <p>All participants must follow safety instructions provided by our staff. Participants under the influence of alcohol or drugs will not be permitted to participate. High Octane reserves the right to refuse entry or remove anyone who poses a safety risk.</p>

        <h2>5. Liability</h2>
        <p>Participation in activities is at your own risk. By participating, you acknowledge the inherent risks involved. High Octane is not liable for any injuries, damages, or losses unless caused by our negligence.</p>

        <h2>6. Intellectual Property</h2>
        <p>All content on this website, including logos, images, and text, is the property of High Octane Sports Arena. Photos and videos taken at the venue may be used for promotional purposes unless you opt out.</p>

        <h2>7. Modifications</h2>
        <p>High Octane reserves the right to modify these terms at any time. Changes will be posted on this page with an updated effective date.</p>

        <p className="text-muted-foreground text-sm">Last updated: March 2026</p>
      </div>
    </div>
  );
}
