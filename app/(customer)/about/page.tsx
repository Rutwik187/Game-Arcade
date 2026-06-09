"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import { motion } from "framer-motion";
import { 
  Users, 
  ShieldCheck, 
  Trophy, 
  Gamepad2, 
  Clock, 
  Phone, 
  Mail, 
  ArrowRight,
  Target,
  Rocket,
  Shield,
  Star,
  Quote,
  CheckCircle2,
  Calendar
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { InteractiveImageBentoGallery, type ImageItem } from "@/components/ui/bento-gallery";
import { useActivityImages } from "@/lib/hooks/use-activity-images";

const MILESTONES = [
  { year: "2012", event: "Incorporated", description: "High Octane Amusement Ltd. was born with a vision to redefine urban entertainment." },
  { year: "2013", event: "Seasons Mall Flagship", description: "Launched our massive 30,000 Sqft entertainment zone, setting new standards in Pune." },
  { year: "2015", event: "Sollazzo Toy Trains", description: "Introduction of specialized children's entertainment systems across key locations." },
  { year: "2016", event: "Dorabjee Mall", description: "Expansion with a high-tech entertainment zone catering to diverse age groups." },
  { year: "2019", event: "Clover Hills Plaza", description: "Unveiling our flagship FEC with Pune's first pro-grade Electric Go-Karting arena." },
];

const STATS = [
  { label: "Elite Experience", value: "12+", icon: Trophy, suffix: "Years" },
  { label: "Action Zones", value: "80+", icon: Gamepad2, suffix: "Activities" },
  { label: "Total Arena", value: "55k", icon: Target, suffix: "Sq. Ft." },
];

const FALLBACK_GALLERY = [
  { id: 1, title: "Go-Karting", desc: "Best-in-class Electric Go-Karts with advanced speed control.", url: "/photos/go-karting/go-karting-primary.jpg" },
  { id: 2, title: "Bowling", desc: "Premium Cosmic Bowling experience for friends and family.", url: "/photos/bowling/bowling-primary.jpg" },
  { id: 3, title: "Paintball", desc: "An all-season indoor Paintball arena with latest safety gear.", url: "/photos/paintball/paintball-primary.jpg" },
  { id: 4, title: "Arcade Games", desc: "A wide selection of classic and modern redemption games.", url: "/photos/arcade/arcade-1.png" },
];

const REVIEWS = [
  {
    name: "Rushikesh Adkitte",
    text: "One of the Biggest Gaming Zone of Pune. The rates are reasonable and also they have an amusement park outside the mall which is functional in the evening and best for kids. Must Visit spot in Pune!",
    rating: 5
  },
  {
    name: "Rohan Singh",
    text: "It was quite a memorable experience that would last for sometime in the future. They had electric cars and the cars were in great condition. The acceleration was good, top speed was about 50-60kmph. At the corners I felt like Michael Schumacher.",
    rating: 5
  },
  {
    name: "Tushar Bhoyar",
    text: "Loved it. Excellent place to spend time with friends! A really good experience for Go-karting and paint ball here. Worth to visit.",
    rating: 5
  }
];

export default function AboutPage() {
  const { data: imageMap } = useActivityImages();

  // Build gallery from Sanity primary images or fall back to static
  const galleryImages: ImageItem[] = React.useMemo(() => {
    if (!imageMap || Object.keys(imageMap).length === 0) return FALLBACK_GALLERY;
    const slugMap: Record<string, { title: string; desc: string }> = {
      "go-karting": { title: "Go-Karting", desc: "Best-in-class Electric Go-Karts with advanced speed control." },
      bowling: { title: "Bowling", desc: "Premium Cosmic Bowling experience for friends and family." },
      paintball: { title: "Paintball", desc: "An all-season indoor Paintball arena with latest safety gear." },
      arcade: { title: "Arcade Games", desc: "A wide selection of classic and modern redemption games." },
    };
    const items: ImageItem[] = [];
    for (const [slug, meta] of Object.entries(slugMap)) {
      const data = imageMap[slug];
      if (data?.primaryImageUrl) {
        items.push({ id: slug, title: meta.title, desc: meta.desc, url: data.primaryImageUrl });
      }
    }
    return items.length > 0 ? items : FALLBACK_GALLERY;
  }, [imageMap]);

  // Resolve safety section image
  const safetyImage = imageMap?.["go-karting"]?.gallery?.[1]?.url
    ?? imageMap?.["go-karting"]?.primaryImageUrl
    ?? "/photos/go-karting/go-karting-2.jpg";

  return (
    <div className="flex flex-col min-h-screen bg-background selection:bg-primary selection:text-white overflow-x-hidden">
      
      {/* Hero Section */}
      <section className="relative h-[95vh] flex items-center justify-center overflow-hidden">
        <video 
          autoPlay 
          muted 
          loop 
          playsInline 
          className="absolute inset-0 w-full h-full object-cover brightness-[0.3] scale-105"
        >
          <source src="/hero-video.mp4" type="video/mp4" />
        </video>
        
        {/* Advanced Gradient Masks */}
        <div className="absolute inset-0 bg-gradient-to-b from-background via-black/20 to-background z-10" />
        <div className="absolute inset-0 bg-primary/5 mix-blend-overlay z-10" />
        <div className="absolute inset-x-0 bottom-0 h-[30vh] bg-gradient-to-t from-background via-background/80 to-transparent z-20" />

        <div className="container relative z-30 px-6 text-center">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col items-center"
          >
            <motion.div 
               initial={{ opacity: 0, y: 10 }}
               animate={{ opacity: 1, y: 0 }}
               transition={{ delay: 0.5 }}
               className="badge-sport badge-action mb-8 text-[11px] tracking-[0.3em] px-6 py-2.5 bg-primary/20 backdrop-blur-md border-primary/30"
            >
              High Octane Family Entertainment
            </motion.div>
            
            <h1 className="font-display text-6xl md:text-9xl font-black tracking-tightest text-white uppercase leading-[0.85] mb-8">
              Pioneers of <br />
              <span className="text-gradient-brand">Real Thrills</span>
            </h1>
            
            <p className="max-w-2xl mx-auto font-body text-lg md:text-2xl text-white/60 font-medium leading-relaxed mb-12">
              Since 2012, we've been crafting high-adrenaline experiences that push the boundaries of urban entertainment.
            </p>
            
            <div className="flex flex-wrap justify-center gap-6">
              <Button size="lg" className="h-16 px-10 text-sm tracking-widest uppercase font-bold glow-primary" asChild>
                <Link href="/activities">Book Your Adventure</Link>
              </Button>
              <Button size="lg" variant="outline" className="h-16 px-10 text-sm tracking-widest uppercase font-bold text-white border-white/20 hover:bg-white/10 backdrop-blur-sm" asChild>
                <Link href="/contact">Inquire Now</Link>
              </Button>
            </div>
          </motion.div>
        </div>

        {/* Hero Decorative Elements */}
        <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-30 opacity-40">
           <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ repeat: Infinity, duration: 2 }}
              className="w-px h-16 bg-gradient-to-b from-primary to-transparent mx-auto"
           />
        </div>
      </section>

      {/* Narrative Section - Glassmorphic Stats */}
      <section className="py-32 relative">
        <div className="absolute top-1/2 left-0 w-full h-[500px] bg-primary/5 blur-[150px] -translate-y-1/2 pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-20 items-center">
            <div className="lg:col-span-6 space-y-10">
              <motion.div
                initial={{ opacity: 0, x: -20 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                className="space-y-6"
              >
                <div className="flex items-center gap-4">
                   <div className="w-12 h-px bg-primary" />
                   <span className="text-primary font-display font-bold uppercase tracking-[0.3em] text-xs">Our Legacy</span>
                </div>
                <h2 className="font-display text-5xl md:text-7xl font-black text-foreground uppercase tracking-tightest leading-[1]">
                  Built for the <br />
                  <span className="text-secondary">Fearless</span>
                </h2>
                <p className="font-body text-xl text-muted-foreground leading-relaxed">
                   High Octane Amusement Ltd. is more than just a gaming zone. We are the architects of adrenaline, providing a wide range of activities desde 2013 across Mumbai and Pune.
                </p>
                <div className="space-y-4 pt-4">
                   {[
                      "55,000+ Sq. Ft. of Premium Activity Area",
                      "Pune's First Pro-Grade Electric Go-Karts",
                      "Advanced Technical Safety Standards"
                   ].map((item, i) => (
                      <div key={i} className="flex items-center gap-3">
                         <CheckCircle2 className="w-5 h-5 text-primary" />
                         <span className="font-body text-foreground/80 font-medium">{item}</span>
                      </div>
                   ))}
                </div>
              </motion.div>
            </div>

            <div className="lg:col-span-6">
              <div className="flex flex-col gap-4">
                {STATS.map((stat, i) => (
                  <motion.div
                    key={stat.label}
                    initial={{ opacity: 0, x: 20 }}
                    whileInView={{ opacity: 1, x: 0 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="relative p-6 bg-background-elevated/40 backdrop-blur-md border border-white/5 group hover:border-primary/30 transition-all duration-500 flex items-center gap-6 overflow-hidden"
                  >
                    {/* Hover Effect */}
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-primary/5 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-1000 ease-in-out" />
                    
                    <div className="relative z-10 w-14 h-14 bg-primary/10 border border-primary/20 flex-shrink-0 flex items-center justify-center group-hover:scale-110 group-hover:bg-primary/20 transition-all duration-500">
                       <stat.icon className="w-6 h-6 text-primary" />
                    </div>
                    
                    <div className="relative z-10 flex-1 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                       <div>
                         <div className="font-display text-4xl font-black text-foreground uppercase tracking-tight leading-none mb-1">{stat.value}</div>
                         <div className="font-body text-[10px] text-muted-foreground uppercase tracking-[0.2em]">{stat.suffix}</div>
                       </div>
                       <div className="font-body text-xs text-primary/80 font-medium uppercase tracking-widest bg-primary/5 px-4 py-2 border border-primary/20 self-start sm:self-auto group-hover:bg-primary/10 transition-colors">
                         {stat.label}
                       </div>
                    </div>
                  </motion.div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Vertical Timeline - Journey */}
      <section className="py-32 bg-background-secondary relative overflow-hidden border-y border-white/5">
        <div className="absolute inset-0 sport-texture opacity-[0.02]" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="text-center max-w-2xl mx-auto mb-24">
            <span className="badge-sport mb-4">Timeline</span>
            <h2 className="font-display text-5xl md:text-6xl font-black text-foreground uppercase tracking-tight">A Decade of Drifting</h2>
          </div>

          <div className="relative max-w-4xl mx-auto">
             {/* The Vertical Track */}
             <div className="absolute left-1/2 top-0 bottom-0 w-px bg-gradient-to-b from-transparent via-primary/50 to-transparent -translate-x-1/2 hidden md:block" />

             <div className="space-y-24">
                {MILESTONES.map((item, i) => (
                   <motion.div 
                      key={i}
                      initial={{ opacity: 0, y: 40 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true, margin: "-100px" }}
                      className={`relative flex items-center gap-12 md:gap-0 ${i % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"}`}
                   >
                      {/* Desktop Node */}
                      <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-4 h-4 bg-background border-2 border-primary rounded-full z-10 hidden md:block group">
                         <div className="absolute inset-0 bg-primary/40 animate-ping rounded-full" />
                      </div>

                      <div className="w-full md:w-[45%]">
                         <div className={`p-8 bg-background-elevated/40 backdrop-blur-xl border border-white/5 relative group hover:border-primary/30 transition-all duration-500 ${i % 2 === 0 ? "text-left" : "md:text-right"}`}>
                            <div className={`font-display text-5xl font-black text-primary/20 mb-2 group-hover:text-primary transition-colors ${i % 2 === 0 ? "" : "md:flex md:justify-end"}`}>
                               {item.year}
                            </div>
                            <h3 className="font-display text-2xl font-black text-foreground uppercase tracking-tight mb-3">
                               {item.event}
                            </h3>
                            <p className="font-body text-muted-foreground leading-relaxed">
                               {item.description}
                            </p>
                            <div className={`absolute bottom-0 h-1 bg-primary scale-x-0 group-hover:scale-x-100 transition-transform duration-500 origin-left ${i % 2 === 0 ? "left-0 w-full" : "right-0 w-full"}`} />
                         </div>
                      </div>
                      
                      <div className="hidden md:block w-[10%]" />
                      <div className="hidden md:block w-[45%]" />
                   </motion.div>
                ))}
             </div>
          </div>
        </div>
      </section>

      {/* Featured Arenas Gallery */}
      <InteractiveImageBentoGallery 
        title="Arena Showcase"
        description="Over 55,000 Sq. Ft. of engineered excitement. Explore our world-class activity zones."
        imageItems={galleryImages}
      />

      {/* Safety & Staff Section - Enhanced UI */}
      <section className="py-32 bg-[#050A15] relative border-y border-white/5 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_30%_50%,rgba(0,188,212,0.1),transparent)]" />
        <div className="absolute top-0 right-0 w-1/2 h-full bg-secondary/5 -skew-x-12 translate-x-1/4 pointer-events-none" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-24 items-center">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              className="space-y-10"
            >
              <div className="space-y-6">
                 <span className="badge-sport badge-navy px-5 py-2">Technical Safety</span>
                 <h2 className="font-display text-5xl md:text-7xl font-black uppercase text-white tracking-tightest leading-[0.9]">
                   Uncompromising <br />
                   <span className="text-secondary text-glow">Standards</span>
                 </h2>
                 <p className="font-body text-xl text-white/50 leading-relaxed max-w-lg">
                   Our arenas are engineered for peak performance and maximum safety, featuring industry-leading protocols and specialized staff.
                 </p>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
                {[
                  { label: "1:1 Staff Ratio", detail: "Active monitoring for every guest on rides", icon: Users },
                  { label: "Auto Mitigation", detail: "Emergency stops & hydraulic safety sensors", icon: ShieldCheck },
                  { label: "Staff Training", detail: "Rigorous 6-month specialized certification", icon: Clock },
                  { label: "Pro Apparel", detail: "Anti-shock gear and pro-grade helmets", icon: Shield }
                ].map((item, i) => (
                  <div key={item.label} className="group p-6 bg-white/5 border border-white/5 hover:border-secondary/30 transition-all duration-500">
                    <div className="w-12 h-12 bg-secondary/10 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                      <item.icon className="w-5 h-5 text-secondary" />
                    </div>
                    <h4 className="font-display font-bold text-white uppercase tracking-widest text-sm mb-2">{item.label}</h4>
                    <p className="font-body text-xs text-white/30 leading-relaxed">{item.detail}</p>
                  </div>
                ))}
              </div>
            </motion.div>

            <motion.div 
               className="relative"
               initial={{ opacity: 0, scale: 0.95 }}
               whileInView={{ opacity: 1, scale: 1 }}
               viewport={{ once: true }}
            >
               <div className="relative aspect-square md:aspect-[4/5] overflow-hidden grayscale-[0.5] hover:grayscale-0 transition-all duration-700">
                  <Image 
                    src={safetyImage} 
                    alt="Safety Focus" 
                    fill 
                    className="object-cover"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#050A15] via-transparent to-transparent" />
               </div>

            </motion.div>
          </div>
        </div>
      </section>

      {/* Leadership & Board - Refined */}
      <section className="py-32 bg-background relative overflow-hidden">
        <div className="container mx-auto px-6">
          <div className="text-center max-w-2xl mx-auto mb-20 space-y-4">
            <span className="badge-sport">Leadership</span>
            <h2 className="font-display text-5xl font-black text-foreground uppercase tracking-tight">Directorial Board</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-12">
            {[
              { name: "Jitendra Mahendra Shringi", role: "Director" },
              { name: "Prem Sunil Sharma", role: "Director" },
              { name: "Haresh Naresh Shringi", role: "Director" }
            ].map((director, i) => (
              <motion.div
                key={director.name}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="relative group pt-12"
              >
                <div className="absolute -top-4 left-8 text-8xl font-display font-black text-primary/5 select-none transition-all duration-700 group-hover:text-primary/10">0{i+1}</div>
                <div className="bg-background-elevated/40 backdrop-blur-md p-10 border border-white/5 group-hover:border-primary/20 transition-all duration-500">
                  <div className="w-12 h-1 bg-primary/20 mb-8 group-hover:w-20 group-hover:bg-primary transition-all duration-500" />
                  <h3 className="font-display text-2xl font-black text-foreground uppercase leading-tight mb-2">{director.name}</h3>
                  <p className="font-body text-xs text-muted-foreground uppercase tracking-[0.3em] font-medium">{director.role}</p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials - Refined */}
      <section className="py-32 bg-background-elevated/20 relative border-y border-white/5">
        <div className="container mx-auto px-6">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-start">
             <div className="lg:col-span-4 space-y-6">
                <span className="badge-sport">Testimonials</span>
                <h2 className="font-display text-5xl font-black text-foreground uppercase tracking-tightest leading-none">Voices of <br />The Arena</h2>
                <div className="w-20 h-1.5 bg-secondary" />
                <p className="font-body text-lg text-muted-foreground leading-relaxed pr-8">
                   We take pride in the memories created at our centers. Here is what our community has to say about their High Octane experience.
                </p>
             </div>
             
             <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                {REVIEWS.map((review, i) => (
                  <motion.div
                    key={review.name}
                    initial={{ opacity: 0, scale: 0.95 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: i * 0.1 }}
                    className="p-8 bg-background border border-white/5 space-y-6 hover:border-primary/20 transition-all duration-500 flex flex-col group h-full"
                  >
                    <Quote className="w-8 h-8 text-primary/40 group-hover:text-primary transition-colors" />
                    <p className="font-body text-lg text-foreground/80 leading-relaxed italic flex-grow">"{review.text}"</p>
                    <div className="pt-6 border-t border-white/5 flex items-center justify-between">
                       <span className="font-display font-black text-foreground uppercase tracking-wider text-sm">{review.name}</span>
                       <div className="flex gap-0.5">
                          {[...Array(review.rating)].map((_, i) => (
                            <Star key={i} className="w-3 h-3 fill-primary text-primary" />
                          ))}
                       </div>
                    </div>
                  </motion.div>
                ))}
             </div>
          </div>
        </div>
      </section>

      {/* Final CTA - Redesigned & Professional */}
      <section className="py-32 relative bg-background overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_70%_50%,rgba(59,130,246,0.05),transparent)]" />
        
        <div className="container mx-auto px-6 relative z-10">
          <div className="max-w-5xl mx-auto bg-gradient-to-br from-background-elevated/80 to-background border border-white/10 overflow-hidden shadow-2xl">
             <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* CTA Info */}
                <div className="lg:col-span-7 p-12 lg:p-20 space-y-10">
                   <div className="space-y-6">
                      <h2 className="font-display text-5xl md:text-7xl font-black text-white uppercase tracking-tightest leading-[0.9]">
                        Begin Your <br />
                        <span className="text-secondary">Adventure</span>
                      </h2>
                      <p className="font-body text-xl text-white/50 leading-relaxed max-w-md">
                        Step into India's premier entertainment hub. Perfect for families, teams, and thrill-seekers.
                      </p>
                   </div>
                   
                   <div className="flex flex-col sm:flex-row gap-6">
                      <Button size="lg" className="h-16 px-10 text-sm tracking-widest uppercase font-bold group" asChild>
                        <Link href="/activities" className="flex items-center gap-3">
                          Book Now <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                        </Link>
                      </Button>
                      <Button size="lg" variant="outline" className="h-16 px-10 text-sm tracking-widest uppercase font-bold border-white/10 hover:bg-white/5" asChild>
                        <Link href="/contact">Inquire More</Link>
                      </Button>
                   </div>
                </div>

                {/* Operations & Contact (Compact) */}
                <div className="lg:col-span-5 bg-white/2 backdrop-blur-xl p-12 lg:p-20 flex flex-col justify-center gap-10 border-t lg:border-t-0 lg:border-l border-white/5">
                   <div className="space-y-6">
                      <div className="flex items-center gap-3 text-secondary">
                         <Calendar className="w-5 h-5" />
                         <span className="font-display font-black uppercase tracking-[0.2em] text-xs">Operations</span>
                      </div>
                      <div className="space-y-4">
                         <div className="flex justify-between items-center group">
                            <span className="font-body text-white/40 text-sm">Mon - Fri</span>
                            <span className="font-display font-bold text-white uppercase tracking-wider text-sm group-hover:text-primary transition-colors">1 PM - 9:30 PM</span>
                         </div>
                         <div className="flex justify-between items-center group">
                            <span className="font-body text-white/40 text-sm">Sat - Sun</span>
                            <span className="font-display font-bold text-white uppercase tracking-wider text-sm group-hover:text-primary transition-colors">1 PM - 10 PM</span>
                         </div>
                      </div>
                   </div>

                   <div className="space-y-6">
                      <div className="flex items-center gap-3 text-primary">
                         <Clock className="w-5 h-5" />
                         <span className="font-display font-black uppercase tracking-[0.2em] text-xs">Direct Connect</span>
                      </div>
                      <div className="space-y-4">
                         <a href="tel:8600063778" className="flex items-center gap-4 group">
                            <div className="w-10 h-10 bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                               <Phone className="w-4 h-4 text-white/60 group-hover:text-primary" />
                            </div>
                            <span className="font-body text-white/80 font-medium group-hover:text-white transition-colors tracking-wide">+91 86000 63778</span>
                         </a>
                         <a href="mailto:info@highoctane.in" className="flex items-center gap-4 group">
                            <div className="w-10 h-10 bg-white/5 flex items-center justify-center group-hover:bg-primary/20 transition-colors">
                               <Mail className="w-4 h-4 text-white/60 group-hover:text-primary" />
                            </div>
                            <span className="font-body text-white/80 font-medium group-hover:text-white transition-colors break-all text-xs lg:text-sm">info@highoctane.in</span>
                         </a>
                      </div>
                   </div>
                </div>
             </div>
          </div>
        </div>
      </section>

    </div>
  );
}
