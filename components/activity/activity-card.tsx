import Image from "next/image";
import Link from "next/link";
import { Clock, Users, ArrowRight } from "lucide-react";

import { cn } from "@/lib/utils";
import { Badge } from "@/components/ui/badge";

export interface ActivityProps {
  id: string;
  title: string;
  slug: string;
  price: string;
  image: string;
  duration: string;
  capacity: string;
  isFullyBooked?: boolean;
}

const accentMap: Record<string, { border: string; text: string; badge: string }> = {
  default: { border: "border-primary", text: "text-primary", badge: "bg-primary" },
};

function getAccent(title: string) {
  const lower = title.toLowerCase();
  if (lower.includes("kart") || lower.includes("racing")) {
    return { border: "border-primary", text: "text-primary", badge: "bg-primary" };
  }
  if (lower.includes("bowl")) {
    return { border: "border-secondary", text: "text-secondary", badge: "bg-secondary" };
  }
  if (lower.includes("paint")) {
    return { border: "border-[hsl(38_95%_52%)]", text: "text-[hsl(38_95%_52%)]", badge: "bg-[hsl(38_95%_52%)]" };
  }
  if (lower.includes("vr") || lower.includes("virtual")) {
    return { border: "border-[hsl(270_80%_55%)]", text: "text-[hsl(270_80%_55%)]", badge: "bg-[hsl(270_80%_55%)]" };
  }
  return { border: "border-primary", text: "text-primary", badge: "bg-primary" };
}

export function ActivityCard({ activity }: { activity: ActivityProps }) {
  const { title, slug, price, image, duration, capacity, isFullyBooked } = activity;
  const accent = getAccent(title);

  return (
    <div className={cn(
      "group bg-white rounded-2xl overflow-hidden border border-border/60 shadow-sm transition-all duration-300 flex flex-col h-full",
      !isFullyBooked && "hover:shadow-xl hover:-translate-y-1 hover:border-transparent"
    )}>
      {/* Image */}
      <Link href={`/activities/${slug}`} className="block relative aspect-video overflow-hidden flex-shrink-0">
        <Image
          src={image}
          alt={title}
          fill
          unoptimized
          className={cn(
            "object-cover transition-transform duration-600 group-hover:scale-105",
            isFullyBooked && "opacity-50 grayscale"
          )}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
        
        {isFullyBooked ? (
          <div className="absolute inset-0 flex items-center justify-center bg-black/30 backdrop-blur-[2px]">
            <span className="badge-sport bg-white/90 text-foreground px-4 py-1.5">FULLY BOOKED</span>
          </div>
        ) : (
          <div className="absolute bottom-3 right-3 bg-white/95 backdrop-blur-sm px-3 py-1 rounded-full font-stat text-sm font-bold text-foreground shadow-sm">
            From {price}
          </div>
        )}
      </Link>

      {/* Content */}
      <div className={`flex-1 p-5 flex flex-col border-t-[3px] ${accent.border}`}>
        <h3 className={cn(
          "font-display text-2xl text-foreground transition-colors tracking-wide",
          !isFullyBooked && `group-hover:${accent.text}`
        )}>
          {title}
        </h3>

        <div className="flex items-center gap-4 mt-2 mb-4 text-sm font-body text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className={cn("w-3.5 h-3.5", accent.text)} />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className={cn("w-3.5 h-3.5", accent.text)} />
            <span>{capacity}</span>
          </div>
        </div>

        <div className="mt-auto">
          {isFullyBooked ? (
            <div className="w-full h-10 rounded-xl bg-muted flex items-center justify-center font-display text-sm tracking-wider text-muted-foreground">
              UNAVAILABLE
            </div>
          ) : (
            <Link
              href={`/activities/${slug}`}
              className={cn(
                "flex items-center justify-between w-full h-10 px-4 rounded-xl font-display tracking-wider text-sm text-white transition-all",
                accent.badge,
                "hover:opacity-90 hover:shadow-md"
              )}
            >
              <span>VIEW DETAILS</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
