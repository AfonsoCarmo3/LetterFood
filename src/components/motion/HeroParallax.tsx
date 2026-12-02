"use client";

import { useRef } from "react";
import { motion, useScroll, useTransform, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { MOTION_DURATION, MOTION_EASE } from "./tokens";

interface HeroParallaxProps {
  heading: ReactNode;
  searchBar: ReactNode;
}

export function HeroParallax({ heading, searchBar }: HeroParallaxProps) {
  const containerRef = useRef<HTMLDivElement>(null);
  const shouldReduceMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end start"],
  });

  const headingY = useTransform(scrollYProgress, [0, 1], [0, -28]);
  const searchY = useTransform(scrollYProgress, [0, 1], [0, -14]);
  const containerOpacity = useTransform(scrollYProgress, [0, 0.85], [1, 0.88]);

  return (
    <motion.div
      ref={containerRef}
      initial={shouldReduceMotion ? false : { opacity: 0, y: 18 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: MOTION_DURATION.slow, ease: MOTION_EASE }}
      style={shouldReduceMotion ? undefined : { opacity: containerOpacity }}
      className="w-full flex flex-col items-center"
    >
      <motion.div
        style={shouldReduceMotion ? undefined : { y: headingY }}
        className="w-full flex justify-center will-change-transform"
      >
        {heading}
      </motion.div>

      <motion.div
        style={shouldReduceMotion ? undefined : { y: searchY }}
        className="w-full flex justify-center will-change-transform"
      >
        {searchBar}
      </motion.div>
    </motion.div>
  );
}
