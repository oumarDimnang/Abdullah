import api from "./axios";
import type { Team } from "@/types/team";

// All teams this moderator has created (across all tournaments)
export const getAllTeams = () =>
  api.get<{ count: number; teams: Team[] }>("/moderator/teams");

export const createTeam = (data: FormData) =>
  api.post<{ message: string; team: Team }>("/moderator/teams", data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

// Copy an existing team into a different tournament
export const assignTeam = (sourceTeamId: string, targetTournamentId: string) =>
  api.post<{ message: string; team: Team }>("/moderator/teams/assign", {
    sourceTeamId,
    targetTournamentId,
  });

export const updateTeam = (id: string, data: FormData) =>
  api.patch<{ message: string; team: Team }>(`/moderator/teams/${id}`, data, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const deleteTeam = (id: string) => api.delete(`/moderator/teams/${id}`);

export const addPlayer = (
  teamId: string,
  data: { fullName: string; email?: string },
) =>
  api.post<{ message: string; team: Team }>(
    `/moderator/teams/${teamId}/players`,
    data,
  );

export const removePlayer = (teamId: string, playerIndex: number) =>
  api.delete(`/moderator/teams/${teamId}/players/${playerIndex}`);
