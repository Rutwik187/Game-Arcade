"use client";

import Link from "next/link";
import { MapPin, Phone, Mail, Flame, Instagram, Facebook, Twitter } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-foreground relative overflow-hidden">
      {/* Speed divider top */}
      <div className="speed-divider w-full" />
      
      {/* Decorative diagonal */}
      <div
        className="absolute top-0 right-0 w-1/3 h-full bg-secondary/10 pointer-events-none"
        style={{ clipPath: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)" }}
      />

      <div className="max-w-7xl mx-auto px-6 py-14 grid grid-cols-1 md:grid-cols-4 gap-10 relative z-10">
        {/* Brand */}
        <div className="space-y-4 md:col-span-1">
          <Link href="/" className="flex items-center gap-2 w-fit group">
            <div className="w-8 h-8 bg-secondary rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shadow-lg shadow-secondary/20">
              <Flame className="w-5 h-5 text-white fill-white" />
            </div>
            <span className="font-display text-2xl text-white tracking-wide">
              High Octane
            </span>
          </Link>
          <p className="font-body text-sm text-white/50 leading-relaxed pr-4">
            Premium Arcade & Adventure booking platform. Go-Karting, Bowling, Paintball & VR Gaming in Raipur.
          </p>
          <div className="flex gap-3 pt-1">
            {[Instagram, Facebook, Twitter].map((Icon, i) => (
              <a
                key={i}
                href="#"
                className="w-8 h-8 rounded-lg bg-white/8 hover:bg-secondary/20 flex items-center justify-center text-white/50 hover:text-secondary transition-all"
              >
                <Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div className="space-y-4">
          <h4 className="font-display text-sm tracking-widest text-white/40 uppercase">Activities</h4>
          <ul className="space-y-2.5">
            {[
              { label: "Go-Karting", href: "/activities/pro-go-karting" },
              { label: "Bowling", href: "/activities/cosmic-bowling" },
              { label: "Paintball", href: "/activities/tactical-paintball" },
              { label: "VR Gaming", href: "/activities/vr-multiplayer" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/60 hover:text-secondary transition-colors text-sm font-body flex items-center gap-1.5 group"
                >
                  <span className="w-1 h-1 rounded-full bg-white/20 group-hover:bg-secondary transition-colors" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Company */}
        <div className="space-y-4">
          <h4 className="font-display text-sm tracking-widest text-white/40 uppercase">Company</h4>
          <ul className="space-y-2.5">
            {[
              { label: "About Us", href: "/about" },
              { label: "Blog", href: "/blog" },
              { label: "Gift Cards", href: "/gift-cards" },
              { label: "Contact", href: "/contact" },
            ].map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  className="text-white/60 hover:text-secondary transition-colors text-sm font-body flex items-center gap-1.5 group"
                >
                  <span className="w-1 h-1 rounded-full bg-white/20 group-hover:bg-secondary transition-colors" />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {/* Contact */}
        <div className="space-y-4">
          <h4 className="font-display text-sm tracking-widest text-white/40 uppercase">Contact</h4>
          <ul className="space-y-3.5">
            <li className="flex items-start gap-3 text-white/60 text-sm font-body">
              <MapPin className="w-4 h-4 text-secondary shrink-0 mt-0.5" />
              <span>123 Racing Circuit Rd, Sector 4<br />Raipur, Chhattisgarh 492001</span>
            </li>
            <li className="flex items-center gap-3 text-white/60 text-sm font-body">
              <Phone className="w-4 h-4 text-secondary shrink-0" />
              <a href="tel:+919876543210" className="hover:text-secondary transition-colors">+91 98765 43210</a>
            </li>
            <li className="flex items-center gap-3 text-white/60 text-sm font-body">
              <Mail className="w-4 h-4 text-secondary shrink-0" />
              <a href="mailto:contact@highoctane.in" className="hover:text-secondary transition-colors">contact@highoctane.in</a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8 py-5 px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
          <p className="text-xs font-body text-white/30">
            © {new Date().getFullYear()} High Octane. All rights reserved.
          </p>
          <div className="flex gap-5">
            <Link href="/policies/privacy" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Privacy Policy</Link>
            <Link href="/policies/terms" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Terms & Conditions</Link>
            <Link href="/policies/cancellation" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Cancellation</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
