import Image from "next/image";
import Link from "next/link";
import { Clock, Users } from "lucide-react";

import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";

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

export function ActivityCard({ activity }: { activity: ActivityProps }) {
  const { title, slug, price, image, duration, capacity, isFullyBooked } = activity;

  return (
    <Card className="bg-background-secondary border-border/10 overflow-hidden group hover:glow-primary-sm hover:border-primary/60 transition-all duration-300 cursor-pointer flex flex-col h-full rounded-xl">
      <Link href={`/activities/${slug}`} className="block relative aspect-video overflow-hidden">
        <Image
          src={image}
          alt={title}
          fill
          unoptimized
          className={cn(
            "object-cover transition-transform duration-700 group-hover:scale-105",
            isFullyBooked && "opacity-50 grayscale"
          )}
        />
        {isFullyBooked && (
          <div className="absolute inset-0 flex items-center justify-center bg-background/40 backdrop-blur-[2px]">
            <Badge variant="cancelled" className="scale-110">FULLY BOOKED</Badge>
          </div>
        )}
        {!isFullyBooked && (
          <Badge variant="secondary" className="absolute top-3 right-3 font-mono border-border/20">
            From {price}
          </Badge>
        )}
      </Link>
      <div className="p-5 flex flex-col flex-1">
        <h3 className="font-display font-black text-2xl uppercase tracking-tight text-foreground group-hover:text-primary transition-colors">
          {title}
        </h3>
        <div className="flex items-center gap-4 mt-3 mb-5 text-sm font-body text-muted-foreground">
          <div className="flex items-center gap-1.5">
            <Clock className="w-4 h-4 text-primary" />
            <span>{duration}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Users className="w-4 h-4 text-primary" />
            <span>{capacity}</span>
          </div>
        </div>
        <div className="mt-auto">
          <Button
            variant={isFullyBooked ? "outline" : "cta"}
            className="w-full justify-between"
            disabled={isFullyBooked}
            asChild={!isFullyBooked}
          >
            {isFullyBooked ? (
              <span>UNAVAILABLE</span>
            ) : (
              <Link href={`/activities/${slug}`}>
                <span>VIEW DETAILS</span>
                <span className="text-xl leading-none">&rarr;</span>
              </Link>
            )}
          </Button>
        </div>
      </div>
    </Card>
  );
}
