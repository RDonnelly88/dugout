"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

import { EASE } from "@/lib/motion";

/**
 * A number that arrives rather than appears.
 *
 * Counts from `from` the first time it is drawn and between values after
 * that, so a rating that moves after a result travels the distance instead of
 * flicking to the new figure — which is the difference between reading a
 * table and watching one.
 *
 * Rounded on the way, because these are ratings, wins and matches: there is no
 * such thing as 1204.6.
 */
export default function Counter({
  value,
  from = 0,
  duration = 0.9,
}: {
  value: number;
  /** Where the count starts on first paint. Zero for a tally. */
  from?: number;
  duration?: number;
}) {
  const reduced = useReducedMotion();
  // From `from` whatever the motion setting, which the server cannot know: a
  // first render that differs from the page it hydrates is a mismatch. Under
  // reduced motion the effect lands on the value straight away.
  const [shown, setShown] = useState(from);
  // What is on screen, not what was last asked for: a value that changes
  // mid-count has to be picked up from where the count had got to, or the
  // number jumps backwards before setting off again.
  const at = useRef(from);

  useEffect(() => {
    if (reduced) {
      at.current = value;
      setShown(value);
      return;
    }

    const controls = animate(at.current, value, {
      duration,
      ease: EASE,
      onUpdate: (next) => {
        at.current = next;
        setShown(next);
      },
    });

    return () => controls.stop();
  }, [value, duration, reduced]);

  return <>{Math.round(shown)}</>;
}
