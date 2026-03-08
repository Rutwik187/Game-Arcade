"use client";

import { useEffect, useState } from "react";
import { motion, useSpring, useTransform } from "framer-motion";

export function CountUp({
  from = 0,
  to,
  duration = 2,
  className,
}: {
  from?: number;
  to: number;
  duration?: number;
  className?: string;
}) {
  const [hasAnimated, setHasAnimated] = useState(false);
  const spring = useSpring(from, { duration: duration * 1000, bounce: 0 });
  const display = useTransform(spring, (current) => Math.round(current));

  useEffect(() => {
    spring.set(to);
    setHasAnimated(true);
  }, [spring, to]);

  return (
    <motion.span
      className={className}
      initial={{ opacity: 0, y: 10 }}
      animate={hasAnimated ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5 }}
    >
      {display}
    </motion.span>
  );
}
