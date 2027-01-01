"use client";

import { ArrowLeft } from "lucide-react";
import React from "react";

import Confetti from "@/components/Confetti";
import MatchHeader from "@/components/matches/MatchHeader";
import MatchImpact from "@/components/matches/MatchImpact";
import MatchNotFound from "@/components/matches/MatchNotFound";
import MatchScore from "@/components/matches/MatchScore";
import MatchStakes from "@/components/matches/MatchStakes";
import TeamsList from "@/components/matches/TeamsList";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useMatchDetail } from "@/hooks/useMatchDetail";

const MatchDetail = () => {
  const {
    match,
    players,
    isLoadingMatch,
    isEditing,
    setIsEditing,
    setOutcome,
    effectiveOutcome,
    teamAScore,
    setTeamAScore,
    teamBScore,
    setTeamBScore,
    showConfetti,
    updateMatchMutation,
    handleSaveResult,
    getPlayerName,
    router,
  } = useMatchDetail();

  if (isLoadingMatch) {
    return (
      <div className="page-container">
        <div className="mb-6 flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="sheen mb-8 h-[300px] rounded-xl"></div>
        <div className="sheen h-[400px] rounded-xl"></div>
      </div>
    );
  }

  if (!match) {
    return <MatchNotFound onBack={() => router.back()} />;
  }

  // Make sure necessary team data exists
  if (!match.teamA || !match.teamB) {
    return (
      <div className="page-container">
        <div className="mb-6 flex items-center gap-2">
          <Button variant="ghost" size="sm" onClick={() => router.back()}>
            <ArrowLeft className="mr-1 h-4 w-4" />
            Back
          </Button>
        </div>
        <div className="p-6 text-center">
          <h2 className="text-xl font-medium">Invalid match data</h2>
          <p className="mt-2 text-muted-foreground">This match has incomplete team information.</p>
          <Button className="mt-4" onClick={() => router.back()}>
            Go Back
          </Button>
        </div>
      </div>
    );
  }

  const isCompleted = match.status === "completed";

  return (
    <div className="page-container mx-auto max-w-4xl animate-slide-up">
      {showConfetti && <Confetti />}

      <div className="mb-6 flex items-center gap-2">
        <Button variant="ghost" size="sm" onClick={() => router.back()}>
          <ArrowLeft className="mr-1 h-4 w-4" />
          Back
        </Button>
      </div>

      <MatchHeader match={match} isCompleted={isCompleted} onEditClick={() => setIsEditing(true)} />

      <Card className="overflow-hidden">
        <CardContent className="p-0 sm:p-0">
          <MatchScore
            match={match}
            isCompleted={isCompleted}
            isEditing={isEditing}
            setOutcome={setOutcome}
            effectiveOutcome={effectiveOutcome}
            teamAScore={teamAScore}
            teamBScore={teamBScore}
            onScoreChange={{
              teamA: setTeamAScore,
              teamB: setTeamBScore,
            }}
            onCancel={() => {
              setIsEditing(false);
              setTeamAScore(match.teamA.score);
              setTeamBScore(match.teamB.score);
            }}
            onSave={handleSaveResult}
            updateMatchMutation={updateMatchMutation}
          />
        </CardContent>
      </Card>

      {/* A result lists the sides with what it did to each player; a
          fixture, with nothing moved yet, just the line-ups. */}
      {isCompleted ? (
        <MatchImpact match={match} players={players} />
      ) : (
        <>
          <TeamsList match={match} players={players} getPlayerName={getPlayerName} />
          <MatchStakes
            teamA={match.teamA.players}
            teamB={match.teamB.players}
            players={players}
            className="mt-6"
          />
        </>
      )}

      {/* Match Notes */}
      {match.notes && (
        <Card className="mt-8 shadow-lg">
          <CardContent>
            <h3 className="mb-3 text-lg font-semibold">Match Notes</h3>
            <p className="whitespace-pre-wrap text-muted-foreground">{match.notes}</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
};

export default MatchDetail;
