"use client";

import Link from "next/link";
import Image from "next/image";
import { MapPin, Phone, Mail, Instagram, Facebook, Linkedin } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-[#050A15] relative overflow-hidden">
      {/* Speed divider top */}
      <div className="h-1 bg-gradient-to-r from-primary via-secondary to-transparent w-full" />
      
      {/* Decorative diagonal */}
      <div
        className="absolute top-0 right-0 w-1/3 h-full bg-secondary/10 pointer-events-none"
        style={{ clipPath: "polygon(20% 0, 100% 0, 100% 100%, 0 100%)" }}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 py-10 sm:py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-8 sm:gap-10 relative z-10">
        {/* Brand */}
        <div className="space-y-4 lg:col-span-1">
          <Link href="/" className="flex items-center gap-2 w-fit group">
            <Image 
              src="/logo.png" 
              alt="High Octane" 
              width={180} 
              height={50} 
              className="h-10 md:h-12 w-auto object-contain brightness-0 invert"
            />
          </Link>
          <p className="font-body text-sm text-white/50 leading-relaxed pr-4">
            Premium Arcade & Adventure Booking Platform in Pune — Bowling, Go-Karting, Paintball, Amusement Rides, VR Gaming & More.
          </p>
          <div className="flex gap-3 pt-1">
            {[
              { Icon: Instagram, href: "https://www.instagram.com/highoctaneindia/" },
              { Icon: Facebook, href: "https://www.facebook.com/HighOctaneIndia/" },
              { Icon: Linkedin, href: "https://in.linkedin.com/company/high-octane-pune" },
            ].map((item, i) => (
              <a
                key={i}
                href={item.href}
                target="_blank"
                rel="noopener noreferrer"
                className="w-8 h-8 rounded-lg bg-white/8 hover:bg-secondary/20 flex items-center justify-center text-white/50 hover:text-secondary transition-all"
              >
                <item.Icon className="w-4 h-4" />
              </a>
            ))}
          </div>
        </div>

        {/* Activities */}
        <div className="space-y-4">
          <h4 className="font-display text-sm tracking-widest text-white/40 uppercase">Activities</h4>
          <ul className="space-y-2.5">
            {[
              { label: "Pro Go-Karting", href: "/activities/pro-go-karting" },
              { label: "Cosmic Bowling", href: "/activities/cosmic-bowling" },
              { label: "Tactical Paintball", href: "/activities/tactical-paintball" },
              { label: "VR Multiplayer", href: "/activities/vr-multiplayer" },
              { label: "Happy Hippo Carnival", href: "/activities/carnival" },
            ].map((item) => (
              <li key={item.href + item.label}>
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
              { label: "Contact Us", href: "/contact" },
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

        {/* Policies */}
        <div className="space-y-4">
          <h4 className="font-display text-sm tracking-widest text-white/40 uppercase">Policies</h4>
          <ul className="space-y-2.5">
            {[
              { label: "Privacy Policy", href: "/policies/privacy" },
              { label: "Terms & Conditions", href: "/policies/terms" },
              { label: "Refund Policy", href: "/policies/cancellation" },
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
              <span>LG Floor, Clover Hills Plaza, NIBM - Undri Road,<br />Kondhwa, Pune 411048</span>
            </li>
            <li className="flex items-center gap-3 text-white/60 text-sm font-body">
              <Phone className="w-4 h-4 text-secondary shrink-0" />
              <div className="flex flex-col">
                <a href="tel:+918600063778" className="hover:text-secondary transition-colors">+91 86000 63778</a>
                <a href="tel:+919763939392" className="hover:text-secondary transition-colors">+91 97639 39392</a>
              </div>
            </li>
            <li className="flex items-center gap-3 text-white/60 text-sm font-body">
              <Mail className="w-4 h-4 text-secondary shrink-0" />
              <a href="mailto:info@highoctane.in" className="hover:text-secondary transition-colors">info@highoctane.in</a>
            </li>
          </ul>
        </div>
      </div>

      {/* Bottom bar */}
      <div className="border-t border-white/8 py-5 px-4 sm:px-6 relative z-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-3 text-center md:text-left">
          <p className="text-xs font-body text-white/30">
            © {new Date().getFullYear()} High Octane Amusement Limited. All rights reserved.
          </p>
          <div className="flex flex-wrap justify-center md:justify-end gap-3 sm:gap-5">
            <Link href="/policies/privacy" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Privacy Policy</Link>
            <Link href="/policies/terms" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Terms & Conditions</Link>
            <Link href="/policies/cancellation" className="text-xs font-body text-white/30 hover:text-secondary transition-colors">Cancellation & Refund Policy</Link>
          </div>
        </div>
      </div>
    </footer>
  );
}
