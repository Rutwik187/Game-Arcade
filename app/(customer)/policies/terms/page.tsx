import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Terms & Conditions | High Octane",
  description: "Read the Terms & Conditions governing your use of High Octane Amusement Limited services.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#050A15] pt-24 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4">
            TERMS & <span className="text-secondary">CONDITIONS</span>
          </h1>
          <div className="h-1 w-20 bg-secondary rounded-full" />
        </div>

        <div className="prose prose-invert prose-headings:font-display prose-headings:uppercase prose-headings:tracking-wider prose-headings:text-white/90 prose-p:font-body prose-p:text-white/60 prose-li:text-white/60 max-w-none space-y-12">
          <section>
            <p className="text-lg leading-relaxed">
              Welcome to <strong className="text-white">High Octane Amusement Limited</strong>. By accessing our website and services, you agree to the following terms:
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">1. Booking & Entry</h2>
            <ul>
              <li>All bookings are subject to availability.</li>
              <li>Valid booking confirmation is required for entry.</li>
              <li>Management reserves the right to refuse entry in case of misconduct.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. Safety Rules</h2>
            <ul>
              <li>Customers must follow all safety instructions for games and rides.</li>
              <li>Certain activities may have age, height, or health restrictions.</li>
              <li>Children must be supervised where required.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Payments</h2>
            <ul>
              <li>Payments can be made online via <strong className="text-secondary">Razorpay</strong> or at the venue.</li>
              <li>Prices are subject to change without prior notice.</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Liability</h2>
            <p>
              High Octane Amusement Limited is not responsible for injuries or damages caused due to negligence or failure to follow safety guidelines.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Damage to Property</h2>
            <p>
              Any damage to equipment or property will be charged to the customer.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. Timings & Usage</h2>
            <p>
              Customers must adhere to booked time slots. Delays may result in reduced playtime.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">7. Changes to Terms</h2>
            <p>
              We reserve the right to update these terms at any time without prior notice.
            </p>
          </section>

          <section className="pt-8 border-t border-white/10">
            <h2 className="text-2xl font-bold mb-6">8. Contact Information</h2>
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
