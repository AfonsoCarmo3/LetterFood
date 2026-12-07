"use client";

import { Children, useRef } from "react";
import { motion, useInView, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";
import { MOTION_DURATION, MOTION_EASE, STAGGER_DELAY } from "./tokens";

interface RevealProps {
  children: ReactNode;
  delay?: number;
  className?: string;
}

export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      initial={shouldReduceMotion ? false : { opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{
        duration: MOTION_DURATION.normal,
        delay,
        ease: MOTION_EASE,
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

const GRID_VIEWPORT = { once: true, amount: 0 } as const;

interface StaggerGridProps {
  children: ReactNode;
  className?: string;
}

/**
 * Grid whose children fade in one after another when it scrolls into view.
 * Uses `animate` (not `whileInView`) so items added later — e.g. after a
 * filter changes — also animate to visible instead of staying hidden.
 */
export function StaggerGrid({ children, className = "" }: StaggerGridProps) {
  const shouldReduceMotion = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  // Any visible pixel starts the animation: a tall grid (60+ dishes) never has
  // 15% of its height on screen, which left the page empty until scrolling.
  const inView = useInView(ref, GRID_VIEWPORT);
  // Long lists stagger faster so the last cards don't lag seconds behind.
  const stagger = Math.min(STAGGER_DELAY, 0.9 / Math.max(Children.count(children), 1));

  return (
    <motion.div
      ref={ref}
      initial={shouldReduceMotion ? false : "hidden"}
      animate={shouldReduceMotion || inView ? "visible" : "hidden"}
      variants={{
        hidden: {},
        visible: {
          transition: {
            staggerChildren: stagger,
          },
        },
      }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface StaggerItemProps {
  children: ReactNode;
  className?: string;
}

export function StaggerItem({ children, className = "" }: StaggerItemProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      variants={
        shouldReduceMotion
          ? undefined
          : {
              hidden: { opacity: 0, y: 22 },
              visible: {
                opacity: 1,
                y: 0,
                transition: {
                  duration: MOTION_DURATION.normal,
                  ease: MOTION_EASE,
                },
              },
            }
      }
      className={className}
    >
      {children}
    </motion.div>
  );
}
