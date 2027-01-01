// Re-export all types from separate files
export * from "./team";

/**
 * A player. Identity only — no record.
 *
 * What a player has done is derived from completed matches and lives in
 * `PlayerRecord`, read through `usePlayerRecords`. Keeping a tally on the
 * player row is what let a card claim "No matches played" beside a season
 * showing twelve.
 */
export type Player = {
  id: string;
  name: string;
  image: string | null;
  imageUrl?: string | null;
  createdAt: string;
  updatedAt: string;
  teamId?: string;
  isActive?: boolean;
};

/** A row on its way into the database: everything but what it mints, and always somebody's team. */
export type New<Row extends { teamId?: string }> = Omit<
  Row,
  "id" | "createdAt" | "updatedAt" | "teamId"
> & { teamId: string };

/** A player's all-time record, from the `player_stats` view. */
export type PlayerRecord = {
  playerId: string;
  playerName: string;
  playerImage: string | null;
  isActive: boolean;
  played: number;
  wins: number;
  draws: number;
  losses: number;
  points: number;
};

// Match types
export type TeamInfo = {
  name: string;
  players: string[];
  score?: number;
};

/**
 * The two states a match can be in, and the only two the column will hold.
 *
 * Kept as values rather than a bare union so a test can hold them against the
 * `matches_status_check` constraint in the migration. A status the database
 * refuses is not a typo the compiler can see: the generated types render the
 * column as `string`, so the check has to be written down somewhere.
 */
export const MATCH_STATUSES = ["scheduled", "completed"] as const;

export type MatchStatus = (typeof MATCH_STATUSES)[number];

export type Match = {
  id: string;
  date: string;
  location?: string;
  teamA: TeamInfo;
  teamB: TeamInfo;
  status: MatchStatus;
  /**
   * Who won: the first side, the second, or neither. The truth about the
   * result — the score is optional detail that must agree with it.
   */
  outcome?: "a" | "b" | "draw" | null;
  createdAt: string;
  updatedAt: string;
  seasonId?: string;
  teamId?: string;
  notes?: string;
};

// Season types
export type Season = {
  id: string;
  name: string;
  startDate: string;
  endDate?: string | null;
  isCurrent: boolean;
  isFinished: boolean;
  createdAt: string;
  updatedAt: string;
  teamId?: string;
};

export type SeasonPlayerStats = {
  seasonId: string;
  seasonName: string;
  playerId: string;
  playerName: string;
  playerImage: string | null;
  wins: number;
  losses: number;
  draws: number;
  played: number;
  points: number;
};

export type SeasonChampion = {
  rank: number;
} & SeasonPlayerStats;

// Updated to include "dnp" as a valid result
export type RecentResult = "win" | "loss" | "draw" | "dnp";
