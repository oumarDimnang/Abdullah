import api from "./axios";
import type { Match } from "@/types/match";

export const getMatchResults = (params?: Record<string, string | number>) =>
  api.get<{ count: number; matches: Match[] }>("/matches/results", { params });

export const getLiveMatches = (sport?: string) =>
  api.get<{ count: number; matches: Match[] }>("/matches/live", {
    params: sport ? { sport } : {},
  });

export const getMatchById = (id: string) =>
  api.get<{ match: Match }>(`/matches/${id}`);

export const getMatchStatistics = (tournamentId?: string) =>
  api.get("/matches/statistics", {
    params: tournamentId ? { tournamentId } : {},
  });

// Moderator / Admin — fixtures
export const createFixture = (data: Record<string, unknown>) =>
  api.post("/matches/fixtures", data);

export const updateFixture = (id: string, data: Record<string, unknown>) =>
  api.patch(`/matches/fixtures/${id}`, data);

// Legacy live-score (still works)
export const updateLiveScore = (
  id: string,
  data: {
    homeScore?: number;
    awayScore?: number;
    status?: string;
    scorers?: unknown[];
  },
) =>
  api.patch<{ message: string; match: Match }>(
    `/matches/${id}/live-score`,
    data,
  );

export const completeMatch = (
  id: string,
  data: { homeScore?: number; awayScore?: number; scorers?: unknown[] },
) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/complete`, data);

// ── Sport-aware moderation ───────────────────────────────────
export const startMatch = (
  id: string,
  data?: { format?: string; superTiebreak?: boolean },
) =>
  api.patch<{ message: string; match: Match }>(
    `/matches/${id}/start`,
    data ?? {},
  );

export const pauseMatch = (id: string, reason?: string) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/pause`, {
    reason,
  });

export const resumeMatch = (id: string) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/resume`, {});

export const endPeriod = (id: string) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/end-period`, {});

export const startPeriod = (id: string) =>
  api.patch<{ message: string; match: Match }>(
    `/matches/${id}/start-period`,
    {},
  );

export const logMatchEvent = (
  id: string,
  data: {
    type: string;
    team?: string;
    playerName?: string;
    points?: number;
    description?: string;
    matchMinute?: number;
  },
) =>
  api.patch<{ message: string; match: Match }>(
    `/matches/${id}/log-event`,
    data,
  );

export const undoLastEvent = (id: string) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/undo-event`, {});

export const endMatch = (id: string) =>
  api.patch<{ message: string; match: Match }>(`/matches/${id}/end-match`, {});
