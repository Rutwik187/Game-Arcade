"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, CalendarDays } from "lucide-react";
import { motion } from "framer-motion";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";

const POSTS = [
  {
    slug: "top-10-karting-tips",
    title: "10 Pro Tips to Shave Seconds Off Your Lap Time",
    category: "Go-Karting",
    date: "Oct 20, 2024",
    excerpt: "Mastering the apex and braking zones can completely change your racing game. Here is what the pros suggest for getting the best times on our track.",
    image: "/images/go-karting.jpg",
    featured: true,
  },
  {
    slug: "neon-bowling-night",
    title: "Why Neon Bowling is the Ultimate Friday Night",
    category: "Bowling",
    date: "Oct 15, 2024",
    excerpt: "Forget the old dreary bowling alleys. Here's why neon lights and upbeat music make bowling the best weekend activity.",
    image: "/images/bowling.jpg",
    featured: false,
  },
  {
    slug: "paintball-tactics",
    title: "Advanced Paintball Tactics for Beginners",
    category: "Paintball",
    date: "Oct 10, 2024",
    excerpt: "Stop getting eliminated in the first 5 minutes. Learn how to work with your squad and hold down strategic choke points.",
    image: "/images/paintball.jpg",
    featured: false,
  },
  {
    slug: "corporate-events",
    title: "Hosting Your Next Corporate Event at High Octane",
    category: "Events",
    date: "Oct 01, 2024",
    excerpt: "Ditch the trust falls and boost team morale with high-speed racing and tactical combat.",
    image: "/images/go-karting.jpg",
    featured: false,
  },
];

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function BlogIndexPage() {
  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border/10 pt-20 pb-12 px-6">
        <div className="max-w-7xl mx-auto py-4">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 className="font-display font-black text-5xl md:text-7xl uppercase text-foreground">
                The <span className="text-secondary">Paddock</span>
              </h1>
              <p className="font-body text-muted-foreground mt-2 max-w-xl text-lg">
                Tips, tricks, events and stories from inside the High Octane track.
              </p>
            </motion.div>
            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="w-full md:w-96 relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
              <Input placeholder="Search articles..." className="pl-10 h-12 bg-background-elevated" />
            </motion.div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-6 mt-12 w-full">
        <motion.div
           variants={container}
           initial="hidden"
           animate="show"
           className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
        >
          {POSTS.map((post) => (
            <motion.div
              key={post.slug}
              variants={fadeUp}
              className={post.featured ? "col-span-full" : "col-span-1"}
            >
              <Link href={`/blog/${post.slug}`} className="block h-full">
                <Card className={`group cursor-pointer bg-background-secondary border-border/10 hover:border-primary/50 transition-all duration-300 h-full flex flex-col overflow-hidden ${post.featured ? "md:flex-row h-auto" : ""}`}>
                  <div className={`relative overflow-hidden ${post.featured ? "w-full md:w-2/3 aspect-video md:aspect-[16/7]" : "w-full aspect-video"}`}>
                    <Image
                      src={post.image}
                      alt={post.title}
                      fill
                      className="object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className={`p-6 flex flex-col flex-1 ${post.featured ? "md:p-10 md:w-1/3 justify-center bg-gradient-to-br from-background-secondary to-background-elevated" : ""}`}>
                    <div className="flex gap-2 items-center mb-4">
                      <Badge variant="secondary" className="font-body">
                        {post.category}
                      </Badge>
                      <span className="text-xs font-body text-muted-foreground flex items-center gap-1">
                        <CalendarDays className="w-3 h-3" /> {post.date}
                      </span>
                    </div>
                    <h2 className={`font-display font-black uppercase tracking-tight text-foreground transition-colors group-hover:text-primary ${post.featured ? "text-4xl lg:text-5xl" : "text-2xl"}`}>
                      {post.title}
                    </h2>
                    <p className={`font-body text-muted-foreground mt-4 ${post.featured ? "text-lg line-clamp-4" : "text-sm line-clamp-3"}`}>
                      {post.excerpt}
                    </p>
                  </div>
                </Card>
              </Link>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </div>
  );
}
