import Link from "next/link";
import { MapPin, Phone, Mail } from "lucide-react";

export function Footer() {
  return (
    <footer className="bg-background-secondary border-t-0 relative">
      <div className="speed-divider w-full absolute top-0 left-0" />
      <div className="max-w-7xl mx-auto px-6 py-16 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="space-y-4">
          <Link href="/" className="flex items-center gap-2 group w-fit">
            <span className="font-display text-2xl font-black text-foreground uppercase tracking-tight">
              High Octane
            </span>
          </Link>
          <p className="font-body text-sm text-muted-foreground pr-4">
            Premium Arcade & Adventure activity booking platform offering Go-Karting, Bowling, and Paintball.
          </p>
        </div>

        <div className="space-y-4">
          <h4 className="font-display text-sm uppercase tracking-widest text-foreground">Activities</h4>
          <ul className="space-y-2">
            <li><Link href="/activities/pro-go-karting" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Go-Karting</Link></li>
            <li><Link href="/activities/cosmic-bowling" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Bowling</Link></li>
            <li><Link href="/activities/tactical-paintball" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Paintball</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="font-display text-sm uppercase tracking-widest text-foreground">Company</h4>
          <ul className="space-y-2">
            <li><Link href="/about" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">About Us</Link></li>
            <li><Link href="/blog" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Blog</Link></li>
            <li><Link href="/gift-cards" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Gift Cards</Link></li>
            <li><Link href="/contact" className="text-muted-foreground hover:text-primary transition-colors text-sm font-body">Contact</Link></li>
          </ul>
        </div>

        <div className="space-y-4">
          <h4 className="font-display text-sm uppercase tracking-widest text-foreground">Contact</h4>
          <ul className="space-y-3">
            <li className="flex items-start gap-3 text-muted-foreground text-sm font-body">
              <MapPin className="w-4 h-4 text-primary shrink-0 mt-0.5" />
              <span>123 Racing Circuit Rd, Sector 4<br />Mumbai, Maharashtra 400001</span>
            </li>
            <li className="flex items-center gap-3 text-muted-foreground text-sm font-body">
              <Phone className="w-4 h-4 text-primary shrink-0" />
              <span>+91 98765 43210</span>
            </li>
            <li className="flex items-center gap-3 text-muted-foreground text-sm font-body">
              <Mail className="w-4 h-4 text-primary shrink-0" />
              <span>contact@highoctane.in</span>
            </li>
          </ul>
        </div>
      </div>
      
      <div className="border-t border-border/10 py-6 px-6 relative overflow-hidden text-center md:text-left flex flex-col md:flex-row justify-between items-center max-w-7xl mx-auto">
        <p className="text-xs font-body text-muted-foreground">
          &copy; {new Date().getFullYear()} High Octane. All rights reserved.
        </p>
        <div className="flex gap-4 mt-4 md:mt-0">
          <Link href="/policies/privacy" className="text-xs font-body text-muted-foreground hover:text-primary transition-colors">Privacy Policy</Link>
          <Link href="/policies/terms" className="text-xs font-body text-muted-foreground hover:text-primary transition-colors">Terms & Conditions</Link>
          <Link href="/policies/cancellation" className="text-xs font-body text-muted-foreground hover:text-primary transition-colors">Cancellation Policy</Link>
        </div>
      </div>
    </footer>
  );
}
