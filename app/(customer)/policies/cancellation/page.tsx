import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | High Octane",
  description: "Learn about our cancellation and refund policies at High Octane Sports Arena.",
};

export default function CancellationPage() {
  return (
    <div className="min-h-screen bg-background pt-8 md:pt-12 pb-16 md:pb-20 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto prose prose-invert prose-headings:font-display prose-headings:uppercase prose-p:font-body">
        <h1 className="text-4xl md:text-5xl font-black text-foreground">
          Cancellation & <span className="text-secondary">Refund</span> Policy
        </h1>

        <h2>1. Cancellation by Customer</h2>
        <p>Bookings can be cancelled through your "My Bookings" page or by contacting our support team:</p>
        <ul>
          <li><strong>48+ hours before:</strong> Full refund</li>
          <li><strong>24–48 hours before:</strong> 50% refund</li>
          <li><strong>Less than 24 hours:</strong> No refund</li>
        </ul>

        <h2>2. Cancellation by High Octane</h2>
        <p>In the event we need to cancel your booking (weather, maintenance, safety), you will receive a full refund or the option to reschedule at no extra cost.</p>

        <h2>3. Refund Processing</h2>
        <p>Refunds are processed within 5–7 business days to the original payment method. You will receive a confirmation email once the refund is initiated.</p>

        <h2>4. No-Shows</h2>
        <p>If you do not show up for your booking without prior cancellation, no refund will be provided. We recommend arriving at least 15 minutes before your session.</p>

        <h2>5. Rescheduling</h2>
        <p>Bookings can be rescheduled at no extra charge up to 24 hours before the session, subject to availability. Contact our team or email bookings@highoctane.in.</p>

        <h2>6. Gift Cards</h2>
        <p>Gift cards are non-refundable but transferable. If a booking made with a gift card is cancelled, the amount will be credited back to the gift card balance.</p>

        <p className="text-muted-foreground text-sm">Last updated: March 2026</p>
      </div>
    </div>
  );
}
