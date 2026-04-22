import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Cancellation & Refund Policy | High Octane",
  description: "At High Octane Amusement Limited, we follow a transparent refund policy.",
};

export default function CancellationPage() {
  return (
    <div className="min-h-screen bg-[#050A15] pt-24 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4 uppercase">
            Cancellation & <span className="text-secondary">Refund</span> Policy
          </h1>
          <div className="h-1 w-20 bg-secondary rounded-full" />
        </div>

        <div className="prose prose-invert prose-headings:font-display prose-headings:uppercase prose-headings:tracking-wider prose-headings:text-white/90 prose-p:font-body prose-p:text-white/60 prose-li:text-white/60 max-w-none space-y-12">
          <section>
            <p className="text-lg leading-relaxed">
              At <strong className="text-white">High Octane Amusement Limited</strong>, we follow a transparent and fair refund policy to ensure the best experience for our customers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">1. Cancellation Policy</h2>
            <ul>
              <li>Bookings cancelled <strong className="text-white">24 hours or more</strong> before the scheduled time are eligible for a full refund.</li>
              <li>Cancellations made within <strong className="text-white">24 hours</strong> of the scheduled time are non-refundable.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. No-Show Policy</h2>
            <p>
              No refund will be provided if the customer does not show up at the scheduled time of the booking. We recommend arriving at least 15 minutes early.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Refund Process</h2>
            <p>
              Approved refunds will be processed within <strong className="text-secondary">5–7 working days</strong> to the original payment method used during the transaction.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Service Issues</h2>
            <p>
              In case of technical issues or unavailability of services from our side, customers will be offered a full refund or a rescheduling option at no extra cost.
            </p>
          </section>

          <section className="pt-8 border-t border-white/10">
            <h2 className="text-2xl font-bold mb-6">5. Contact for Refunds</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 not-prose">
              <div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1 font-display">Email</p>
                <a href="mailto:info@highoctane.in" className="text-white hover:text-secondary transition-colors text-lg">info@highoctane.in</a>
              </div>
              <div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1 font-display">Phone</p>
                <a href="tel:+918600063778" className="text-white hover:text-secondary transition-colors text-lg">+91 86000 63778</a>
              </div>
            </div>
          </section>

          <div className="pt-8 text-white/20 text-xs italic">
            Last updated: April 2024
          </div>
        </div>
      </div>
    </div>
  );
}
