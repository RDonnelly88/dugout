"use client";

import { motion, useReducedMotion } from "motion/react";

import { cn } from "@/lib/utils";

const INK = {
  accent: "border-accent text-accent",
  win: "border-win text-win",
  draw: "border-draw text-draw",
  loss: "border-loss text-loss",
  plain: "border-foreground/70 text-foreground/70",
} as const;

/**
 * A referee's stamp: a ruled box of narrow capitals at a slant, the ink worn
 * in places, landing with a thump.
 *
 * Decoration only, and hidden from a screen reader, so whatever it says must
 * also be said in the text beside it. Under reduced motion it is simply
 * there, already stamped.
 */
export default function Stamp({
  children,
  ink = "accent",
  tilt = -8,
  className,
}: {
  children: React.ReactNode;
  ink?: keyof typeof INK;
  /** Degrees. A stamp is never put down square. */
  tilt?: number;
  className?: string;
}) {
  const reduced = useReducedMotion();

  return (
    <motion.span
      aria-hidden
      className={cn(
        "inline-block rounded-sm border-[3px] stamp-worn px-2 py-0.5 font-display text-sm font-extrabold tracking-[0.18em] uppercase [font-stretch:72%] opacity-90 select-none",
        INK[ink],
        className,
      )}
      // The same start whatever the motion setting, which the server cannot
      // know; reduced motion lands it at once rather than skipping it.
      initial={{ scale: 1.8, opacity: 0, rotate: tilt }}
      animate={{ scale: 1, opacity: 0.9, rotate: tilt }}
      transition={
        reduced ? { duration: 0 } : { type: "spring", stiffness: 520, damping: 24, delay: 0.25 }
      }
    >
      {children}
    </motion.span>
  );
}
