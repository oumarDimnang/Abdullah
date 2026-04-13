import type { Sport } from "@/lib/constants";
import type { RosterMember } from "@/types/team";

export interface Scorer {
  playerName: string;
  team: string;
  points: number;
}

export interface MatchEvent {
  _id: string;
  type: string;
  team?: string;
  playerName?: string;
  points: number;
  description?: string;
  period?: string;
  matchMinute?: number;
  scoreAfter: { home: number; away: number };
  timestamp: string;
}

export interface VolleyballSetScore {
  set: number;
  home: number;
  away: number;
  winner: "home" | "away" | null;
}

export interface PadelSetScore {
  set: number;
  homeGames: number;
  awayGames: number;
  winner: "home" | "away" | null;
  tiebreak?: boolean;
}

export interface MatchState {
  clockRunning: boolean;
  startedAt?: string;
  pausedAt?: string;
  elapsedSeconds: number;

  // Football
  half: number;
  addedTime: number;

  // Basketball
  quarter: number;
  format: "NBA" | "FIBA";
  homeFouls: number;
  awayFouls: number;
  homeTimeouts: number;
  awayTimeouts: number;

  // Volleyball
  currentSet: number;
  homeSetsWon: number;
  awaySetsWon: number;
  setScores: VolleyballSetScore[];
  homeSetScore: number;
  awaySetScore: number;
  serving?: "home" | "away" | null;

  // Padel
  homeGames: number;
  awayGames: number;
  homePointLabel: string;
  awayPointLabel: string;
  padSets: PadelSetScore[];
  homePadSetsWon: number;
  awayPadSetsWon: number;
  tiebreakActive: boolean;
  homeTBPoints: number;
  awayTBPoints: number;
  superTiebreak: boolean;
}

/** Populated ObjectId ref — `name` always present, `roster` only on detail endpoints */
export interface MatchTeam {
  _id: string;
  name: string;
  image_url?: string | null;
  roster?: RosterMember[];
}

export interface Match {
  _id: string;
  tournament: {
    _id: string;
    name: string;
    sport: Sport;
  };
  sport: Sport;
  homeTeam: MatchTeam;
  awayTeam: MatchTeam;
  venue?: string;
  scheduledAt: string;
  status: "scheduled" | "in_progress" | "completed" | "postponed" | "cancelled";
  homeScore: number;
  awayScore: number;
  winnerTeam?: MatchTeam | null;
  scorers: Scorer[];
  events: MatchEvent[];
  matchState: MatchState;
  updatedBy?: string;
  createdAt: string;
  updatedAt: string;
}
