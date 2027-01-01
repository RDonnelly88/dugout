import { useQuery } from "@tanstack/react-query";
import { TrendingUp, Trophy, Flag } from "lucide-react";
import React from "react";

import PlayerAvatar from "@/components/players/PlayerAvatar";
import ResultStrip from "@/components/players/ResultStrip";
import { Badge } from "@/components/ui/badge";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "@/components/ui/hover-card";
import { useTeam } from "@/contexts/TeamContext";
import { usePlayerRecords } from "@/hooks/usePlayerRecords";
import { useRecentResults } from "@/hooks/useRecentResults";
import { getCurrentSeason, getSeasonPlayerStats } from "@/lib/db";
import { calculatePlayerRanks } from "@/lib/ranking-utils";
import type { Player } from "@/types";

type FormationPlayerProps = {
  player: Player;
  index: number;
  teamColor: "red" | "green";
  onClick?: () => void;
};

const FormationPlayer = ({ player, index, teamColor, onClick }: FormationPlayerProps) => {
  const { currentTeam } = useTeam();
  const { recordFor } = usePlayerRecords();
  const record = recordFor(player.id, player.name);

  const bgColor = teamColor === "red" ? "bg-destructive" : "bg-win";
  const textColor = "text-foreground";

  // Get current season
  const { data: currentSeason } = useQuery({
    queryKey: ["currentSeason", currentTeam?.id],
    queryFn: getCurrentSeason,
  });

  // The squad's recent nights rather than the season's: a card on the pitch
  // is not a season view. One map for the whole formation, not a query a head.
  const { resultsFor, isLoading } = useRecentResults();

  // Get season stats
  const { data: seasonPlayerStats = [] } = useQuery({
    queryKey: ["seasonPlayerStats", currentSeason?.id],
    queryFn: () => (currentSeason ? getSeasonPlayerStats(currentSeason.id) : Promise.resolve([])),
    enabled: !!currentSeason,
  });

  const playerSeasonStats = seasonPlayerStats.find((stat) => stat.playerId === player.id);

  // By the league's own rules, so a tie on points is settled the way the
  // table settles it and two players level share a place.
  const playerRank =
    playerSeasonStats && playerSeasonStats.played > 0
      ? (calculatePlayerRanks(seasonPlayerStats)[player.id] ?? null)
      : null;

  const recentResults = resultsFor(player.id);

  return (
    <div className="player-formation-card">
      <HoverCard>
        <HoverCardTrigger asChild>
          <button
            type="button"
            className="flex cursor-pointer flex-col items-center"
            onClick={onClick}
          >
            <div className="relative">
              <Badge
                variant="outline"
                className={`absolute -top-3 -right-3 ${bgColor} ${textColor} flex h-6 w-6 items-center justify-center rounded-full p-0 text-xs font-bold shadow-md`}
              >
                {index + 1}
              </Badge>
              <PlayerAvatar
                name={player.name}
                image={player.image}
                size="md"
                className="border-2 border-white/50 shadow-lg transition-all duration-200 hover:border-white"
              />
            </div>
            {/* On a chip of its own: the grass behind it is a stripe of two
                greens, and no one text colour reads on both. */}
            <span className="mt-1 max-w-[72px] truncate rounded bg-surface/90 px-1.5 py-0.5 text-center text-xs font-medium text-foreground">
              {player.name}
            </span>
          </button>
        </HoverCardTrigger>
        <HoverCardContent className="w-72 border border-border bg-popover p-3 text-foreground">
          <div className="flex space-x-3">
            <PlayerAvatar name={player.name} image={player.image} size="md" />
            <div>
              <h4 className="font-bold">{player.name}</h4>
              <div className="flex items-center text-xs">
                <Flag className="mr-1 h-3 w-3 text-draw" />
                <span className="text-draw">
                  Season rank: {playerRank ? `#${playerRank}` : "N/A"}
                </span>
              </div>
            </div>
          </div>

          {/* Season Stats */}
          {playerSeasonStats && (
            <div className="mt-3 rounded-md bg-info/15 p-2">
              <div className="mb-1 flex items-center">
                <Trophy className="mr-1 h-3 w-3 text-info" />
                <h5 className="text-xs font-medium text-info">Season Stats</h5>
              </div>
              <div className="grid grid-cols-4 gap-1 text-center">
                <div>
                  <span className="text-sm font-bold">{playerSeasonStats.played}</span>
                  <span className="block text-xs text-info">Played</span>
                </div>
                <div>
                  <span className="text-sm font-bold">{playerSeasonStats.wins}</span>
                  <span className="block text-xs text-win">Won</span>
                </div>
                <div>
                  <span className="text-sm font-bold">{playerSeasonStats.losses}</span>
                  <span className="block text-xs text-loss">Lost</span>
                </div>
                <div>
                  <span className="text-sm font-bold">{playerSeasonStats.draws}</span>
                  <span className="block text-xs text-draw">Draw</span>
                </div>
              </div>
            </div>
          )}

          {/* Overall Stats */}
          <div className="mt-3 grid grid-cols-4 gap-2">
            <div className="rounded-md bg-info/15 p-2 text-center">
              <div className="text-sm font-bold">{record.played}</div>
              <div className="text-xs text-info">Played</div>
            </div>
            <div className="rounded-md bg-win/15 p-2 text-center">
              <div className="text-sm font-bold">{record.wins}</div>
              <div className="text-xs text-win">Won</div>
            </div>
            <div className="rounded-md bg-draw/15 p-2 text-center">
              <div className="text-sm font-bold">{record.draws}</div>
              <div className="text-xs text-draw">Draw</div>
            </div>
            <div className="rounded-md bg-loss/15 p-2 text-center">
              <div className="text-sm font-bold">{record.losses}</div>
              <div className="text-xs text-loss">Lost</div>
            </div>
          </div>

          {/* Player form display */}
          <div className="mt-2 rounded-md border border-border bg-info/15 p-2">
            <div className="mb-1 flex items-center">
              <TrendingUp className="mr-1 h-3 w-3 text-info" />
              <h5 className="text-xs font-medium text-info">Recent Form</h5>
            </div>
            <div className="flex space-x-1">
              {isLoading ? (
                <div className="w-full text-center text-xs opacity-70">Loading form data...</div>
              ) : recentResults.length > 0 ? (
                <ResultStrip results={recentResults} size="sm" />
              ) : (
                <div className="w-full text-center text-xs opacity-70">No recent matches</div>
              )}
            </div>
          </div>
        </HoverCardContent>
      </HoverCard>
    </div>
  );
};

export default FormationPlayer;
