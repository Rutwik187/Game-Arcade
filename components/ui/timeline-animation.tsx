'use client';
import { motion, HTMLMotionProps } from 'framer-motion';
import React, { forwardRef, ReactNode } from 'react';

export type TimelineContentProps = {
  as?: string;
  animationNum?: number;
  timelineRef?: React.RefObject<any>;
  customVariants?: any;
  children?: ReactNode;
  className?: string;
  href?: string;
  target?: string;
  rel?: string;
} & HTMLMotionProps<any>;

export const TimelineContent = forwardRef<any, TimelineContentProps>(
  ({ as = 'div', animationNum = 0, timelineRef, customVariants, children, ...props }, ref) => {
    
    // Default variants matching the ones in the user's snippet
    const defaultVariants = {
      visible: (i: number) => ({
        y: 0,
        opacity: 1,
        filter: "blur(0px)",
        transition: {
          delay: i * 0.2, // slightly faster than the default 0.4
          duration: 0.5,
        },
      }),
      hidden: {
        filter: "blur(10px)",
        y: -20,
        opacity: 0,
      },
    };

    const variants = customVariants || defaultVariants;
    const Component = (motion as any)[as] || motion.div;

    return (
      <Component
        ref={ref}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "80px" }}
        variants={variants}
        custom={animationNum}
        {...props}
      >
        {children}
      </Component>
    );
  }
);

TimelineContent.displayName = 'TimelineContent';
