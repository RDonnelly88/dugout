import { Loader2, UserX } from "lucide-react";
import React from "react";

import { cn } from "@/lib/utils";
import { RecentResult } from "@/types";

interface ResultStripProps {
  results: Array<RecentResult>;
  size?: "xs" | "sm" | "md" | "lg";
  showLabel?: boolean;
  isLoading?: boolean;
  /**
   * One more result, drawn after the run and ringed.
   *
   * For a screen about a single night, where the run is context and that night
   * is the subject. Kept apart from `results` so the ring cannot land on a
   * square that is simply the most recent one.
   */
  latest?: RecentResult;
}

const ResultStrip = ({
  results = [],
  size = "md",
  showLabel = false,
  isLoading = false,
  latest,
}: ResultStripProps) => {
  // Create empty squares for loading state
  if (isLoading) {
    return (
      <div className="flex flex-col">
        {showLabel && <div className="mb-1 text-xs text-muted-foreground">Last five</div>}
        <div className="flex items-center space-x-1">
          <Loader2
            className={cn(
              size === "xs"
                ? "h-4 w-4"
                : size === "sm"
                  ? "h-5 w-5"
                  : size === "md"
                    ? "h-6 w-6"
                    : "h-8 w-8",
              "animate-spin text-info",
            )}
          />
          <span className="ml-2 text-xs text-muted-foreground">Loading results…</span>
        </div>
      </div>
    );
  }

  // Don't render anything if there's no results or it's empty
  if ((!results || results.length === 0) && !latest) {
    return <div className="text-xs text-muted-foreground">No match data</div>;
  }

  // Only show the 5 most recent results
  // For display, we want most recent on the right
  const shown = results.slice(0, 5).reverse();

  const square = (result: RecentResult, index: number, ringed = false) => {
    let bgColor = "bg-surface-2";
    let textColor = "text-muted-foreground";
    let letter = "-";

    switch (result) {
      case "win":
        bgColor = "bg-win";
        textColor = "text-win-foreground";
        letter = "W";
        break;
      case "loss":
        bgColor = "bg-loss";
        textColor = "text-loss-foreground";
        letter = "L";
        break;
      case "draw":
        bgColor = "bg-draw";
        textColor = "text-draw-foreground";
        letter = "D";
        break;
      case "dnp":
        bgColor = "bg-surface-2";
        textColor = "text-muted-foreground";
        letter = "DNP";
        break;
    }

    return (
      <div
        key={index}
        className={cn(
          "flex shrink-0 items-center justify-center rounded font-semibold",
          bgColor,
          textColor,
          size === "xs"
            ? "h-4 w-4 text-[8px]"
            : size === "sm"
              ? "h-5 w-5 text-[10px]"
              : size === "md"
                ? "h-6 w-6 text-xs"
                : "h-8 w-8 text-sm",
          // The gap is what makes the ring legible. Drawn tight to the square
          // it sits on a win, a loss or a draw — three saturated colours, one
          // of them close enough to the accent to swallow it. Offset, the ring
          // reads against the panel instead, so it looks the same whatever
          // result it happens to land on.
          ringed && "ml-2 ring-2 ring-accent ring-offset-2 ring-offset-surface-2",
        )}
        title={
          ringed
            ? "This match"
            : result === "win"
              ? "Win"
              : result === "loss"
                ? "Loss"
                : result === "draw"
                  ? "Draw"
                  : result === "dnp"
                    ? "Did Not Play"
                    : "No result"
        }
      >
        {result === "dnp" ? (
          size === "xs" || size === "sm" ? (
            <UserX className={size === "xs" ? "h-2.5 w-2.5" : "h-3 w-3"} />
          ) : size === "md" ? (
            <UserX className="h-3.5 w-3.5" />
          ) : (
            "DNP"
          )
        ) : (
          letter
        )}
      </div>
    );
  };

  return (
    <div className="flex flex-col">
      {showLabel && <div className="mb-1 text-xs text-muted-foreground">Last five</div>}
      <div className="flex items-center space-x-1">
        {shown.map((result, index) => square(result, index))}
        {latest !== undefined && square(latest, shown.length, true)}
      </div>
    </div>
  );
};

export default ResultStrip;
