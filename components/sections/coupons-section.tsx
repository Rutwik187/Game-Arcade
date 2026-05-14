import * as React from "react";
import Image from "next/image";
import { Tag, Percent, Banknote, Clock } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { getCouponSettings, getHomepageCoupons } from "@/lib/sanity/fetch";
import { CouponCopyButton } from "@/components/ui/coupon-copy-button";

// ── Types ─────────────────────────────────────────────────────────────────────

interface HomepageCoupon {
  _id: string;
  code: string;
  title: string;
  description?: string;
  discountType: "percentage" | "fixed";
  discountValue: number;
  maxDiscount?: number;
  minOrderAmount?: number;
  accentColor?: string;
  bannerImage?: {
    alt?: string;
    url?: string;
  };
}

interface CouponSettings {
  enableCoupons: boolean;
  sectionTitle?: string;
  sectionSubtitle?: string;
}

// ── Server Component ──────────────────────────────────────────────────────────

export async function CouponsSection() {
  const [settings, coupons]: [CouponSettings | null, HomepageCoupon[]] =
    await Promise.all([getCouponSettings(), getHomepageCoupons()]);

  // Hide section if globally disabled or no coupons available
  if (!settings?.enableCoupons || !coupons.length) return null;

  const title = settings.sectionTitle || "Exclusive Offers";
  const subtitle =
    settings.sectionSubtitle ||
    "Use these promo codes at checkout to unlock special discounts.";

  return (
    <section className="py-14 md:py-20 lg:py-24 bg-background relative overflow-hidden">
      {/* Background decorations */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-96 h-96 bg-primary/5 rounded-full blur-3xl" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-secondary/5 rounded-full blur-3xl" />
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="mb-10 md:mb-14">
          <div className="inline-flex items-center gap-2 bg-primary/10 text-primary border border-primary/20 text-xs px-4 py-1.5 rounded-none font-bold uppercase tracking-[0.2em] mb-5">
            <Tag className="w-3.5 h-3.5" />
            Promo Codes
          </div>
          <h2 className="font-display text-3xl sm:text-4xl md:text-5xl font-black uppercase tracking-tighter text-foreground leading-none mb-4">
            {title}
          </h2>
          <p className="font-body text-muted-foreground max-w-xl text-base">{subtitle}</p>
        </div>

        {/* Coupon Cards Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {coupons.map((coupon) => (
            <CouponCard key={coupon._id} coupon={coupon} />
          ))}
        </div>
      </div>
    </section>
  );
}

// ── Coupon Card ───────────────────────────────────────────────────────────────

function CouponCard({ coupon }: { coupon: HomepageCoupon }) {
  const accent = coupon.accentColor || "#00BCD4";
  const isPercent = coupon.discountType === "percentage";
  const discountLabel = isPercent
    ? `${coupon.discountValue}% OFF`
    : `₹${coupon.discountValue} OFF`;

  return (
    <div className="group relative rounded-2xl overflow-hidden border border-border/20 bg-card hover:border-border/50 transition-all duration-300 hover:-translate-y-1 hover:shadow-2xl">
      {/* Banner image area */}
      <div className="relative h-44 w-full overflow-hidden">
        {coupon.bannerImage?.url ? (
          <Image
            src={coupon.bannerImage.url}
            alt={coupon.bannerImage.alt || coupon.title}
            fill
            className="object-cover transition-transform duration-500 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
        ) : (
          <div
            className="absolute inset-0"
            style={{
              background: `linear-gradient(135deg, ${accent}33, ${accent}11)`,
            }}
          />
        )}
        {/* Overlay gradient */}
        <div
          className="absolute inset-0"
          style={{
            background: `linear-gradient(to top, rgba(0,0,0,0.65) 0%, transparent 60%)`,
          }}
        />

        {/* Discount Badge - floating over image */}
        <div
          className="absolute top-4 left-4 px-3 py-1.5 rounded-full text-white text-sm font-black uppercase tracking-widest shadow-lg"
          style={{ background: accent }}
        >
          {isPercent ? (
            <span className="flex items-center gap-1.5">
              <Percent className="w-3.5 h-3.5" />
              {discountLabel}
            </span>
          ) : (
            <span className="flex items-center gap-1.5">
              <Banknote className="w-3.5 h-3.5" />
              {discountLabel}
            </span>
          )}
        </div>
      </div>

      {/* Card body */}
      <div className="p-5 space-y-3">
        <h3 className="font-display text-lg font-black uppercase tracking-tight text-foreground leading-tight">
          {coupon.title}
        </h3>

        {coupon.description && (
          <p className="text-xs text-muted-foreground leading-relaxed line-clamp-2">
            {coupon.description}
          </p>
        )}

        {/* Restrictions */}
        <div className="flex flex-wrap gap-2">
          {coupon.minOrderAmount && (
            <Badge variant="outline" className="text-[10px] border-border/40 text-muted-foreground font-bold uppercase tracking-wide">
              Min ₹{coupon.minOrderAmount}
            </Badge>
          )}
          {isPercent && coupon.maxDiscount && (
            <Badge variant="outline" className="text-[10px] border-border/40 text-muted-foreground font-bold uppercase tracking-wide">
              Max ₹{coupon.maxDiscount} off
            </Badge>
          )}
        </div>

        {/* Dashed coupon code row */}
        <div className="mt-1 flex items-center justify-between rounded-lg border border-dashed border-border bg-muted/30 px-4 py-3">
          <div>
            <p className="text-[9px] font-bold uppercase tracking-widest text-muted-foreground mb-0.5">
              Promo Code
            </p>
            <p className="font-mono font-black text-base tracking-widest text-foreground">
              {coupon.code}
            </p>
          </div>
          <CouponCopyButton code={coupon.code} accentColor={accent} />
        </div>

        <p className="text-[9px] text-muted-foreground/60 font-bold uppercase tracking-widest flex items-center gap-1">
          <Clock className="w-3 h-3" />
          Apply at checkout
        </p>
      </div>
    </div>
  );
}
