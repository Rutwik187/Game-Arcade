"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, CalendarDays, Loader2 } from "lucide-react";
import { motion } from "framer-motion";
import { useQuery } from "@tanstack/react-query";

import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card } from "@/components/ui/card";
import { urlFor } from "@/sanity/lib/image";
import { format } from "date-fns";

const container = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: { staggerChildren: 0.1 } },
};

const fadeUp = {
  hidden: { opacity: 0, y: 20 },
  show: { opacity: 1, y: 0 },
};

export default function BlogIndexPage() {
  const { data: posts, isLoading, error } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await fetch("/api/blog");
      if (!res.ok) throw new Error("Failed to fetch posts");
      return res.json();
    },
  });

  return (
    <div className="min-h-screen bg-background relative pb-24">
      {/* Header */}
      <div className="bg-background-secondary border-b border-border/10 pt-8 md:pt-12 pb-10 md:pb-12 px-4 sm:px-6">
        <div className="max-w-7xl mx-auto py-4">
          <div className="flex flex-col md:flex-row justify-between items-end gap-6">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }}>
              <h1 className="font-display font-black text-3xl sm:text-5xl md:text-7xl uppercase text-foreground">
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

      <div className="max-w-7xl mx-auto px-4 sm:px-6 mt-8 md:mt-12 w-full">
        {isLoading ? (
          <div className="flex flex-col items-center justify-center py-24 gap-4">
            <Loader2 className="w-8 h-8 text-primary animate-spin" />
            <p className="text-muted-foreground font-body">Fuelling up the paddock...</p>
          </div>
        ) : error ? (
          <div className="text-center py-24 text-destructive font-body">
            Something went wrong while fetching the posts.
          </div>
        ) : !posts || posts.length === 0 ? (
          <div className="text-center py-24 text-muted-foreground font-body">
            No posts found in the paddock yet.
          </div>
        ) : (
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {posts.map((post: any) => (
              <motion.div
                key={post.slug}
                variants={fadeUp}
                className={post.featured ? "col-span-full" : "col-span-1"}
              >
                <Link href={`/blog/${post.slug}`} className="block h-full">
                  <Card className={`group cursor-pointer bg-background-secondary border-border/10 hover:border-primary/50 transition-all duration-300 h-full flex flex-col overflow-hidden ${post.featured ? "md:flex-row h-auto" : ""}`}>
                    <div className={`relative overflow-hidden ${post.featured ? "w-full md:w-2/3 aspect-video md:aspect-[16/7]" : "w-full aspect-video"}`}>
                      {post.image && (
                        <Image
                          src={post.image}
                          alt={post.title}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-700"
                        />
                      )}
                    </div>
                    <div className={`p-6 flex flex-col flex-1 ${post.featured ? "md:p-10 md:w-1/3 justify-center bg-gradient-to-br from-background-secondary to-background-elevated" : ""}`}>
                      <div className="flex gap-2 items-center mb-4">
                        {post.category && (
                          <Badge variant="secondary" className="font-body">
                            {post.category}
                          </Badge>
                        )}
                        <span className="text-xs font-body text-muted-foreground flex items-center gap-1">
                          <CalendarDays className="w-3 h-3" /> {post.date ? format(new Date(post.date), "MMM dd, yyyy") : "No date"}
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
        )}
      </div>
    </div>
  );
}
