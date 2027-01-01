"use client";

import React from "react";

import { useSideNames } from "@/hooks/useSideNames";
import { Player } from "@/types";

import { formationConfigs } from "./constants";
import FormationPlayer from "./FormationPlayer";

interface FormationProps {
  teamA: Player[];
  teamB: Player[];
  teamSize: string;
  onRemovePlayer?: (teamId: "A" | "B", playerId: string) => void;
}

const Formation = ({ teamA, teamB, teamSize, onRemovePlayer }: FormationProps) => {
  const sides = useSideNames();

  const formationConfig = formationConfigs[teamSize] || formationConfigs["5"];

  const handleRemovePlayer = (team: "A" | "B", playerId: string) => {
    if (onRemovePlayer) {
      onRemovePlayer(team, playerId);
    }
  };

  const renderTeam = (players: Player[], side: "A" | "B", teamColor: "red" | "green") => {
    if (!players.length) {
      return (
        <div className="empty-team-pitch flex h-full flex-col items-center justify-center text-chalk/90">
          <p>No players selected</p>
        </div>
      );
    }

    const { rows } = formationConfig;

    let playerIndex = 0;

    return (
      <div className="relative flex h-full flex-col justify-between py-6">
        {/* Pitch markings */}
        <div className="field-markings">
          <div className="center-circle absolute top-1/2 left-1/2 h-20 w-20 -translate-x-1/2 -translate-y-1/2 transform rounded-full border-2 border-chalk/40"></div>
          <div className="halfway-line absolute top-1/2 left-0 w-full border-t-2 border-chalk/40"></div>
          <div className="penalty-area-top absolute top-0 left-1/2 h-16 w-36 -translate-x-1/2 transform border-r-2 border-b-2 border-l-2 border-chalk/40"></div>
          <div className="penalty-area-bottom absolute bottom-0 left-1/2 h-16 w-36 -translate-x-1/2 transform border-t-2 border-r-2 border-l-2 border-chalk/40"></div>
          <div className="goal-area-top absolute top-0 left-1/2 h-6 w-16 -translate-x-1/2 transform border-r-2 border-b-2 border-l-2 border-chalk/40"></div>
          <div className="goal-area-bottom absolute bottom-0 left-1/2 h-6 w-16 -translate-x-1/2 transform border-t-2 border-r-2 border-l-2 border-chalk/40"></div>
        </div>

        {rows.map((playersInRow, rowIndex) => {
          return (
            <div
              key={`${side}-row-${rowIndex}`}
              className="formation-row flex items-center justify-center gap-6"
            >
              {Array(playersInRow)
                .fill(0)
                .map((_, posIndex) => {
                  if (playerIndex >= players.length) return null;

                  const player = players[playerIndex++];

                  return (
                    <FormationPlayer
                      key={`${player.id}-${rowIndex}-${posIndex}`}
                      player={player}
                      index={playerIndex - 1}
                      teamColor={teamColor}
                      onClick={() => handleRemovePlayer(side, player.id)}
                    />
                  );
                })}
            </div>
          );
        })}
      </div>
    );
  };

  return (
    <div className="mb-8 grid grid-cols-1 gap-4 md:grid-cols-2">
      <div className="team-pitch-container" data-testid="formation-team-a">
        <div className="team-pitch relative h-auto min-h-[180px] overflow-hidden rounded-t-lg pitch py-4">
          {renderTeam(teamA, "A", "red")}
        </div>
        <div className="team-name-banner rounded-b-lg bg-info py-2 text-center font-semibold text-white">
          {sides.A}
        </div>
      </div>
      <div className="team-pitch-container" data-testid="formation-team-b">
        <div className="team-pitch relative h-auto min-h-[180px] overflow-hidden rounded-t-lg pitch py-4">
          {renderTeam(teamB, "B", "green")}
        </div>
        <div className="team-name-banner rounded-b-lg bg-win py-2 text-center font-semibold text-win-foreground">
          {sides.B}
        </div>
      </div>
    </div>
  );
};

export default Formation;
