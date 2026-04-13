import type { Sport } from "@/lib/constants";

export interface Tournament {
  _id: string;
  name: string;
  description?: string;
  sport: Sport;
  location?: string;
  startDate: string;
  endDate: string;
  status: "upcoming" | "ongoing" | "completed" | "cancelled";
  maxTeams: number;
  image_url?: string | null;
  createdBy: {
    _id: string;
    username: string;
    email: string;
    role: string;
  };
  createdAt: string;
  updatedAt: string;
}

export interface Standing {
  teamId: string;
  teamName: string;
  teamImageUrl?: string | null;
  played: number;
  won: number;
  drawn: number;
  lost: number;
  scoreFor: number;
  scoreAgainst: number;
  scoreDifference: number;
  points: number;
}

export interface TopScorer {
  playerName: string;
  teamId: string;
  teamName: string;
  teamImageUrl?: string | null;
  totalPoints: number;
}
