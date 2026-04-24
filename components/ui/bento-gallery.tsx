"use client"

import React, { useRef, useState, useEffect } from "react"
import {
  motion,
  useScroll,
  useTransform,
  AnimatePresence,
} from "framer-motion"
import { cn } from "@/lib/utils"
import { X, Maximize2, Aperture } from "lucide-react"

// Defines the structure for each image item in the gallery
export type ImageItem = {
  id: number | string
  title: string
  desc: string
  url: string
  span?: string // Optional Tailwind CSS grid span classes
}

// Defines the props for the main gallery component
interface InteractiveImageBentoGalleryProps {
  imageItems: ImageItem[]
  title: string
  description: string
  className?: string
}

const containerVariants = {
  hidden: {},
  visible: {
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const itemVariants = {
  hidden: { opacity: 0, y: 30, filter: "blur(10px)" },
  visible: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { type: "spring", stiffness: 80, damping: 20 },
  },
}

const ImageModal = ({
  item,
  onClose,
}: {
  item: ImageItem
  onClose: () => void
}) => {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/95 backdrop-blur-xl p-4 sm:p-8"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0, y: 20 }}
        animate={{ scale: 1, opacity: 1, y: 0 }}
        exit={{ scale: 0.9, opacity: 0, y: 20 }}
        className="relative w-full max-w-5xl max-h-[90vh] flex flex-col items-center gap-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="relative w-full h-full overflow-hidden rounded-none border border-white/10 shadow-2xl">
            <img
                src={item.url}
                alt={item.title}
                className="w-full h-full object-contain max-h-[70vh]"
            />
        </div>
        
        <div className="text-center space-y-2 max-w-2xl">
            <h3 className="font-display text-3xl md:text-4xl text-white uppercase font-black tracking-tight">{item.title}</h3>
            <p className="font-body text-white/60 text-lg leading-relaxed">{item.desc}</p>
        </div>

        <button
            onClick={onClose}
            className="absolute -top-12 right-0 md:-right-12 md:top-0 text-white/50 transition-colors hover:text-white p-2 hover:bg-white/10 rounded-full"
            aria-label="Close image view"
        >
            <X size={32} />
        </button>
      </motion.div>
    </motion.div>
  )
}

export const InteractiveImageBentoGallery: React.FC<
  InteractiveImageBentoGalleryProps
> = ({ imageItems, title, description, className }) => {
  const [selectedItem, setSelectedItem] = useState<ImageItem | null>(null)
  const [dragConstraint, setDragConstraint] = useState(0)
  const containerRef = useRef<HTMLDivElement>(null)
  const gridRef = useRef<HTMLDivElement>(null)
  const targetRef = useRef<HTMLDivElement>(null)

  const { scrollYProgress } = useScroll({
    target: targetRef,
    offset: ["start end", "end start"],
  })
  
  const opacity = useTransform(scrollYProgress, [0, 0.1, 0.9, 1], [0, 1, 1, 0])
  const y = useTransform(scrollYProgress, [0, 0.1], [50, 0])

  return (
    <section
      ref={targetRef}
      className={cn("relative w-full overflow-hidden py-16 md:py-20 bg-background border-y border-border/10", className)}
    >
      <style jsx global>{`
        @keyframes marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(-50%); }
        }
        .animate-marquee {
          animation: marquee 80s linear infinite;
        }
        .pause-marquee:hover .animate-marquee {
          animation-play-state: paused;
        }
      `}</style>

      {/* Background Decor */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full h-full sport-texture opacity-[0.03] pointer-events-none" />
      <div className="absolute -top-24 right-0 w-96 h-96 bg-primary/5 blur-[120px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-24 left-0 w-96 h-96 bg-secondary/5 blur-[120px] rounded-full pointer-events-none" />

      <motion.div
        style={{ opacity, y }}
        className="container mx-auto px-6 text-left mb-12"
      >
        <span className="badge-sport badge-action mb-3 inline-flex text-[10px]">
           <Aperture className="w-3 h-3 mr-1.5 fill-current" /> Captured Moments
        </span>
        <h2 className="font-display text-4xl md:text-5xl font-black tracking-tightest text-foreground uppercase leading-[1.1] mb-4">
          {title}
        </h2>
        <p className="max-w-xl font-body text-base text-muted-foreground leading-relaxed">
          {description}
        </p>
      </motion.div>

      <div className="relative w-full overflow-hidden pause-marquee">
        <div className="flex w-max gap-6 px-6 animate-marquee">
          {/* Double the items for seamless loop */}
          {[...imageItems, ...imageItems].map((item, idx) => (
            <motion.div
              key={`${item.id}-${idx}`}
              className={cn(
                "group relative aspect-[4/5] w-[18rem] md:w-[22rem] flex-shrink-0 overflow-hidden bg-card border border-border/40 transition-all duration-500 hover:border-primary/40 hover:shadow-2xl hover:-translate-y-2",
                item.span
              )}
              onClick={() => setSelectedItem(item)}
              onKeyDown={(e) => e.key === "Enter" && setSelectedItem(item)}
              tabIndex={0}
              aria-label={`View ${item.title}`}
            >
              <img
                src={item.url}
                alt={item.title}
                className="absolute inset-0 h-full w-full object-cover transition-all duration-700 group-hover:scale-110"
              />
              
              {/* Overlay details */}
              <div className="absolute inset-0 bg-secondary/10 opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent opacity-40 group-hover:opacity-80 transition-opacity" />
              
              <div className="absolute top-3 right-3 z-10 opacity-0 group-hover:opacity-100 transition-all translate-y-[-5px] group-hover:translate-y-0">
                  <div className="p-1.5 bg-white/10 backdrop-blur-md rounded-none border border-white/20">
                      <Maximize2 size={14} className="text-white" />
                  </div>
              </div>

              <div className="absolute bottom-0 left-0 right-0 p-6 z-10 translate-y-4 group-hover:translate-y-0 transition-transform duration-500">
                <div className="h-px w-10 bg-primary mb-3 origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-500 delay-100" />
                <h3 className="font-display text-xl md:text-2xl font-black text-white uppercase tracking-tight">{item.title}</h3>
                <p className="mt-1 font-body text-xs text-white/60 line-clamp-2 opacity-0 group-hover:opacity-100 transition-opacity duration-500 delay-200">{item.desc}</p>
              </div>

              <div className="absolute top-0 left-0 w-1.5 h-1.5 bg-primary scale-0 group-hover:scale-100 transition-transform duration-300 origin-top-left" />
            </motion.div>
          ))}
        </div>
      </div>
      <AnimatePresence>
        {selectedItem && (
          <ImageModal item={selectedItem} onClose={() => setSelectedItem(null)} />
        )}
      </AnimatePresence>
    </section>
  )
}


