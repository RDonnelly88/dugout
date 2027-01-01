import type { Transition } from "motion/react";

/*
 * How things move, so they all move alike. What comes, goes or changes is Motion's. What never stops, like a
 * spinner, is CSS in globals.css, which a phone can keep up without any help from the page.
 */

/** Lands, with a bounce. */
export const POP = { type: "spring", stiffness: 420, damping: 18 } satisfies Transition;
/** Quick away and slow to finish, for a count or a bar. */
export const EASE = [0.22, 1, 0.36, 1] as const;
