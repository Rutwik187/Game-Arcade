"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, CalendarDays, User } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";

import { Badge } from "@/components/ui/badge";

const POST = {
  title: "10 Pro Tips to Shave Seconds Off Your Lap Time",
  category: "Go-Karting",
  date: "Oct 20, 2024",
  author: "RacerX",
  image: "/images/go-karting.jpg",
  content: `
## Master the Racing Line

The fastest way around a track isn't always the shortest. The “racing line” minimizes the severity of corners, allowing you to carry more speed. Remember the golden rule: Outside, Inside, Outside. Approach the turn from the outside edge, hit the apex on the inside, and let the kart drift to the outside exit.

## Smooth Steering Inputs

Aggressive, jerky steering scrubs off speed. Your steering movements should be fluid. Think of the steering wheel as an extension of the kart's momentum—every sudden turn creates friction that slows you down.

### The Apex is Everything
Hitting the apex correctly is the difference between an amateur and a pro. Missing it by just a few inches can cost you precious tenths of a second.

- **Early Apex:** Good for maximizing entry speed but terrible for exit speed.
- **Late Apex:** The preferred method for most corners. It allows you to get back on the throttle earlier, maximizing your speed down the subsequent straight.

## Braking: Less is More

Novice drivers brake too much and too often. Trust the grip of the kart. Brake in a straight line before you turn in, trail off the brake as you start to steer, and then smoothly apply the throttle.

> "To finish first, first you must finish. But to finish fast, you must brake late."

## Keep Your Eyes Up

Look where you want to go. Don't stare at the kart directly in front of you or the wall you're trying to avoid. Your hands will naturally follow your eyes. If you look at the apex while entering a corner, and then look to the exit track out point as you hit the apex, your driving will become much smoother and faster.

*Practice these tips consistently, and you'll see your lap times drop significantly at High Octane.*
  `,
};

export default function BlogPostPage() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  return (
    <div className="min-h-screen bg-background relative pb-24 font-body">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[60] origin-left"
        style={{ scaleX }}
      />

      {/* Hero Header */}
      <div className="relative h-[50vh] min-h-[400px] w-full mt-16 md:mt-16 overflow-hidden">
        <Image src={POST.image} alt={POST.title} fill className="object-cover" />
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        
        <div className="absolute inset-0 flex flex-col justify-end pb-12 px-6">
          <div className="max-w-4xl mx-auto w-full">
            <Link href="/blog" className="inline-flex items-center text-sm font-body text-muted-foreground hover:text-primary mb-6 transition-colors">
              <ChevronLeft className="w-4 h-4 mr-1" />
              BACK TO PADDOCK
            </Link>
            
            <div className="flex gap-3 items-center mb-4">
              <Badge variant="secondary" className="font-body tracking-wider">{POST.category}</Badge>
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <CalendarDays className="w-4 h-4" /> <span>{POST.date}</span>
              </div>
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <User className="w-4 h-4" /> <span>{POST.author}</span>
              </div>
            </div>

            <h1 className="font-display font-black text-5xl md:text-7xl uppercase text-foreground leading-[0.9] tracking-tighter">
              {POST.title}
            </h1>
          </div>
        </div>
      </div>

      {/* Article Content */}
      <div className="max-w-4xl mx-auto px-6 mt-12 w-full">
        <article className="prose prose-invert prose-lg max-w-none 
          prose-headings:font-display prose-headings:uppercase prose-headings:tracking-tight prose-headings:font-black prose-headings:text-foreground
          prose-p:text-muted-foreground prose-p:leading-relaxed prose-p:font-body
          prose-a:text-primary prose-a:no-underline hover:prose-a:underline
          prose-blockquote:border-l-primary prose-blockquote:bg-background-elevated prose-blockquote:py-2 prose-blockquote:px-6 prose-blockquote:not-italic prose-blockquote:rounded-r-lg prose-blockquote:border-y prose-blockquote:border-r prose-blockquote:border-border/10
          prose-strong:text-foreground prose-strong:font-bold
          prose-ul:text-muted-foreground prose-li:marker:text-primary
        ">
          <div dangerouslySetInnerHTML={{ __html: POST.content.replace(/\n\n/g, '</p><p>').replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>').replace(/### (.*?)\n/g, '<h3>$1</h3>').replace(/## (.*?)\n/g, '<h2>$1</h2>').replace(/> "(.*?)"/g, '<blockquote>"$1"</blockquote>').replace(/-(.*?)\n/g, '<li>$1</li>').replace(/<li>.*<\/li>/g, '<ul>$&</ul>') }} />
        </article>
      </div>
    </div>
  );
}
