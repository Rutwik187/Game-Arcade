import { Metadata } from "next";

export const metadata: Metadata = {
  title: "Privacy Policy | High Octane",
  description: "Learn how High Octane Sports Arena collects, uses, and protects your personal data.",
};

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-[#050A15] pt-24 md:pt-32 pb-16 md:pb-24 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto">
        <div className="mb-12">
          <h1 className="text-4xl md:text-6xl font-black text-white tracking-tight mb-4">
            PRIVACY <span className="text-secondary">POLICY</span>
          </h1>
          <div className="h-1 w-20 bg-secondary rounded-full" />
        </div>

        <div className="prose prose-invert prose-headings:font-display prose-headings:uppercase prose-headings:tracking-wider prose-headings:text-white/90 prose-p:font-body prose-p:text-white/60 prose-li:text-white/60 max-w-none space-y-12">
          <section>
            <p className="text-lg leading-relaxed">
              At <strong className="text-white">High Octane Amusement Limited</strong>, we are committed to protecting your privacy and ensuring the security of your personal data.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">1. Information We Collect</h2>
            <p>We may collect the following information when you use our website or services:</p>
            <ul>
              <li>Name</li>
              <li>Mobile number</li>
              <li>Email address</li>
              <li>Booking details</li>
              <li>Payment details (processed securely via Razorpay)</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">2. How We Use Your Information</h2>
            <p>We use your information to:</p>
            <ul>
              <li>Confirm bookings and reservations</li>
              <li>Provide customer support</li>
              <li>Process payments</li>
              <li>Send important updates and notifications</li>
            </ul>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">3. Payment Security</h2>
            <p>
              All payments are processed through secure payment gateways like <strong className="text-secondary">Razorpay</strong>. We do not store your card or banking details on our servers.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">4. Sharing of Information</h2>
            <p>
              We do not sell or rent your personal data. Information may only be shared with payment processors or if required by law to comply with legal obligations.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">5. Cookies</h2>
            <p>
              Our website may use cookies to enhance user experience, analyze site usage, and improve our services.
            </p>
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-4">6. User Consent</h2>
            <p>By using our website, you agree to this Privacy Policy.</p>
          </section>

          <section className="pt-8 border-t border-white/10">
            <h2 className="text-2xl font-bold mb-6">7. Contact Us</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 not-prose">
              <div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1 font-display">Email</p>
                <a href="mailto:info@highoctane.in" className="text-white hover:text-secondary transition-colors text-lg">info@highoctane.in</a>
              </div>
              <div>
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1 font-display">Phone</p>
                <a href="tel:+918600063778" className="text-white hover:text-secondary transition-colors text-lg">+91 86000 63778</a>
              </div>
              <div className="md:col-span-2">
                <p className="text-white/40 text-xs uppercase tracking-widest mb-1 font-display">Address</p>
                <p className="text-white/80 text-lg leading-snug">
                  LG Floor, Clover Hills Plaza, NIBM - Undri Road,<br />
                  Kondhwa, Pune 411048
                </p>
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
