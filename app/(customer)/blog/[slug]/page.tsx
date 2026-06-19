"use client";

import * as React from "react";
import Image from "next/image";
import Link from "next/link";
import { ChevronLeft, CalendarDays, Loader2 } from "lucide-react";
import { motion, useScroll, useSpring } from "framer-motion";
import { useQuery } from "@tanstack/react-query";
import { PortableText } from "@portabletext/react";
import { useParams } from "next/navigation";

import { Badge } from "@/components/ui/badge";
import { urlFor } from "@/sanity/lib/image";
import { format } from "date-fns";

const components = {
  types: {
    image: ({ value }: any) => (
      <div className="relative w-full aspect-video my-8 rounded-xl overflow-hidden">
        <Image
          src={urlFor(value).url()}
          alt={value.alt || "Post image"}
          fill
          className="object-cover"
        />
      </div>
    ),
  },
  block: {
    h1: ({ children }: any) => <h1 className="text-4xl font-display font-black uppercase mt-12 mb-6">{children}</h1>,
    h2: ({ children }: any) => <h2 className="text-3xl font-display font-black uppercase mt-10 mb-5">{children}</h2>,
    h3: ({ children }: any) => <h3 className="text-2xl font-display font-black uppercase mt-8 mb-4">{children}</h3>,
    blockquote: ({ children }: any) => (
      <blockquote className="border-l-4 border-primary bg-background-elevated p-6 my-8 rounded-r-lg italic text-lg">
        {children}
      </blockquote>
    ),
  },
};

export default function BlogPostPage() {
  const { slug } = useParams();
  const { data: post, isLoading, error } = useQuery({
    queryKey: ["post", slug],
    queryFn: async () => {
      const res = await fetch(`/api/blog/${slug}`);
      if (!res.ok) throw new Error("Failed to fetch post");
      return res.json();
    },
    enabled: !!slug,
  });

  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background">
        <Loader2 className="w-10 h-10 text-primary animate-spin mb-4" />
        <p className="text-muted-foreground font-body">Preparing the race report...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background px-6 text-center">
        <h1 className="font-display font-black text-4xl uppercase mb-4">Post Not Found</h1>
        <p className="text-muted-foreground font-body mb-8">This article seems to have gone off track.</p>
        <Link href="/blog" className="text-primary hover:underline font-body flex items-center">
          <ChevronLeft className="w-4 h-4 mr-1" /> BACK TO PADDOCK
        </Link>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background relative pb-24 font-body">
      {/* Scroll Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1 bg-primary z-[60] origin-left"
        style={{ scaleX }}
      />

      {/* Hero Header */}
      <div className="relative h-[50vh] min-h-[400px] w-full mt-16 md:mt-16 overflow-hidden">
        {post.image && <Image src={post.image} alt={post.title} fill className="object-cover" />}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/60 to-transparent" />
        
        <div className="absolute inset-0 flex flex-col justify-end pb-12 px-6">
          <div className="max-w-4xl mx-auto w-full">
            <Link href="/blog" className="inline-flex items-center text-sm font-body text-muted-foreground hover:text-primary mb-6 transition-colors">
              <ChevronLeft className="w-4 h-4 mr-1" />
              BACK TO PADDOCK
            </Link>
            
            <div className="flex gap-3 items-center mb-4">
              {post.category && <Badge variant="secondary" className="font-body tracking-wider">{post.category}</Badge>}
              <div className="flex items-center gap-1.5 text-sm text-foreground/80">
                <CalendarDays className="w-4 h-4" /> <span>{post.date ? format(new Date(post.date), "MMM dd, yyyy") : "No date"}</span>
              </div>
            </div>

            <h1 className="font-display font-black text-5xl md:text-7xl uppercase text-foreground leading-[0.9] tracking-tighter">
              {post.title}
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
          prose-blockquote:border-none prose-blockquote:p-0 prose-blockquote:m-0
          prose-strong:text-foreground prose-strong:font-bold
          prose-ul:text-muted-foreground prose-li:marker:text-primary
        ">
          <PortableText value={post.body} components={components} />
        </article>
      </div>
    </div>
  );
}
