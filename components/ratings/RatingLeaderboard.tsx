"use client";

import { ChevronDown, ChevronUp, Hourglass, Minus } from "lucide-react";
import { motion, useReducedMotion } from "motion/react";
import type { Route } from "next";

import Counter from "@/components/Counter";
import PlayerAvatar from "@/components/players/PlayerAvatar";
import { awayExplanation } from "@/components/ratings/away";
import TransitionLink from "@/components/TransitionLink";
import { ELO, RECENT_MATCHES } from "@/lib/config";
import { displayRating, type PlayerRating } from "@/lib/elo";
import { EASE } from "@/lib/motion";
import type { Player } from "@/types";

function Delta({ change }: { change: number }) {
  const rounded = Math.round(change);
  if (rounded === 0) {
    return (
      <span className="inline-flex items-center gap-0.5 text-muted-foreground">
        <Minus className="h-3 w-3" />0
      </span>
    );
  }
  const up = rounded > 0;
  return (
    <span className={`tabular inline-flex items-center gap-0.5 ${up ? "text-win" : "text-loss"}`}>
      {up ? <ChevronUp className="h-3 w-3" /> : <ChevronDown className="h-3 w-3" />}
      {Math.abs(rounded)}
    </span>
  );
}

/**
 * The ratings table.
 *
 * The bar behind each row is the player's rating within the squad's own range,
 * not an absolute scale — a spread of forty points and a spread of four hundred
 * both fill the row, because what anyone wants to see is the order and the
 * gaps, and an absolute scale would render a tight squad as twelve identical
 * bars.
 */
export default function RatingLeaderboard({
  ratings,
  players,
}: {
  ratings: PlayerRating[];
  players: Player[];
}) {
  const reduced = useReducedMotion();
  const byId = new Map(players.map((p) => [p.id, p]));

  if (ratings.length === 0) {
    return (
      <p className="py-10 text-center text-sm text-muted-foreground">
        Nobody has played yet. A rating appears after somebody&apos;s first game.
      </p>
    );
  }

  const values = ratings.map((r) => r.rating);
  const low = Math.min(...values);
  const high = Math.max(...values);
  const span = Math.max(1, high - low);

  return (
    <ol className="space-y-1">
      {ratings.map((rating, index) => {
        const player = byId.get(rating.playerId);
        if (!player) return null;

        const share = (rating.rating - low) / span;
        // What the last match did to them, whether or not they were in it —
        // rather than what their own last match did, which may have been in
        // March and reads as though they had just moved.
        const played = rating.missed === 0;

        return (
          <li key={rating.playerId}>
            <TransitionLink
              href={`/players/${rating.playerId}` as Route}
              className={`focus-ring relative flex items-center gap-2 overflow-hidden rounded-lg border bg-surface px-2.5 py-2.5 transition-colors hover:border-border-strong sm:gap-3 sm:px-3 ${
                // The top of the ladder lit like a leader's board.
                index === 0 ? "border-accent/50 glow-accent" : "border-border"
              }`}
              shareAvatar
            >
              {/* Behind the content, so the row stays readable at any width. */}
              <motion.span
                aria-hidden
                className="absolute inset-y-0 left-0 bg-accent/10"
                // The same start whatever the motion setting, which the
                // server cannot know; reduced motion fills it at once.
                initial={{ width: 0 }}
                animate={{ width: `${12 + share * 88}%` }}
                transition={
                  reduced ? { duration: 0 } : { duration: 0.7, delay: index * 0.04, ease: EASE }
                }
              />

              <span className="tabular relative w-6 shrink-0 text-center text-sm font-semibold text-muted-foreground">
                {index + 1}
              </span>
              <PlayerAvatar
                name={player.name}
                image={player.image}
                size="sm"
                className="relative"
              />
              {/* Wrapping rather than cut short: a surname is what tells
                  the two Davies apart. */}
              <span className="relative min-w-0 flex-1 leading-tight font-medium">
                {player.name}
              </span>
              <span className="relative hidden text-xs text-muted-foreground sm:block">
                {rating.games} games
              </span>
              {/* Shown from the first game rather than held back for ten, so a
                  new squad has a table. Marked, because a number resting on
                  three results is a rougher guess than one resting on forty —
                  it moves at the same rate as everyone else's, it is just
                  built on less. */}
              {rating.unsettled && (
                <span
                  className="relative hidden shrink-0 rounded-full bg-surface-2 px-2 py-0.5 text-[11px] text-muted-foreground sm:block"
                  title={`Rests on ${rating.games} games — a rough guess until ${ELO.settledAfter}`}
                >
                  rough
                </span>
              )}
              {/* Said in words, not just an icon and a number. */}
              {rating.missed >= ELO.awayAfter && (
                <span
                  className="relative hidden items-center gap-1 text-xs whitespace-nowrap text-muted-foreground sm:inline-flex"
                  title={
                    rating.counted === 0
                      ? `None of their games are in the squad's last ${RECENT_MATCHES} matches, so what is left of them is small and the rating says little about them now.`
                      : awayExplanation(rating.missed)
                  }
                >
                  <Hourglass className="h-3 w-3 shrink-0" />
                  {rating.counted === 0 ? "no recent games" : `away ${rating.missed}`}
                </span>
              )}
              <span
                // Wide enough for an arrow and two digits. At w-12 a swing of
                // twelve points rendered as "1".
                className="relative w-11 shrink-0 text-right text-xs sm:w-14"
                title={played ? "Change from the last match" : awayExplanation(rating.missed)}
              >
                <Delta change={rating.lastChange} />
              </span>
              <span className="tabular relative w-12 shrink-0 text-right text-base font-bold sm:w-14">
                {/* Counted from the mark everybody starts on, so the number
                    travels the distance this player has actually covered
                    rather than up from nought. */}
                <Counter value={displayRating(rating.rating)} from={ELO.start} />
              </span>
            </TransitionLink>
          </li>
        );
      })}
    </ol>
  );
}
