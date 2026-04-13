import api from "./axios";
import type { Tournament, Standing, TopScorer } from "@/types/tournament";
import type { Team } from "@/types/team";
import type { Match } from "@/types/match";

export const searchTournaments = (params?: Record<string, string | number>) =>
  api.get<{ count: number; tournaments: Tournament[] }>("/tournaments", {
    params,
  });

export const getTournamentDetails = (id: string) =>
  api.get<{
    tournament: Tournament;
    summary: {
      teamsCount: number;
      completedMatches: number;
      liveMatches: number;
    };
  }>(`/tournaments/${id}`);

export const getTournamentTeams = (id: string) =>
  api.get<{ count: number; teams: Team[] }>(`/tournaments/${id}/teams`);

export const getTournamentMatches = (id: string, status?: string) =>
  api.get<{ count: number; matches: Match[] }>(`/tournaments/${id}/matches`, {
    params: status ? { status } : {},
  });

export const getTournamentStandings = (id: string) =>
  api.get<{ tournamentId: string; standings: Standing[] }>(
    `/tournaments/${id}/standings`,
  );

export const getTopScorers = (id: string) =>
  api.get<{ count: number; topScorers: TopScorer[] }>(
    `/tournaments/${id}/top-scorers`,
  );

export const getTournamentStatistics = (id: string) =>
  api.get(`/tournaments/${id}/statistics`);

// Admin
export const createTournament = (data: FormData) =>
  api.post("/tournaments", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const updateTournament = (id: string, data: FormData) =>
  api.put(`/tournaments/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteTournament = (id: string) =>
  api.delete(`/tournaments/${id}`);

export const getTournamentReport = (id: string) =>
  api.get(`/tournaments/${id}/report`);
