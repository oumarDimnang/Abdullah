export const SPORTS = [
  "football",
  "basketball",
  "volleyball",
  "padel",
] as const;
export type Sport = (typeof SPORTS)[number];

export const SPORT_LABELS: Record<string, string> = {
  football: "Football",
  basketball: "Basketball",
  volleyball: "Volleyball",
  padel: "Padel",
};

export const SPORT_ICONS: Record<string, string> = {
  football: "⚽",
  basketball: "🏀",
  volleyball: "🏐",
  padel: "🎾",
};

export const MATCH_STATUS_LABELS: Record<string, string> = {
  scheduled: "Scheduled",
  in_progress: "Live",
  completed: "FT",
  postponed: "Postponed",
  cancelled: "Cancelled",
};

export const TOURNAMENT_STATUS_LABELS: Record<string, string> = {
  upcoming: "Upcoming",
  ongoing: "Ongoing",
  completed: "Completed",
  cancelled: "Cancelled",
};

export const ROUTES = {
  HOME: "/",
  MATCHES: "/matches",
  MATCH_DETAIL: "/matches/:id",
  TOURNAMENTS: "/tournaments",
  TOURNAMENT_DETAIL: "/tournaments/:id",
  LOGIN: "/login",
  REGISTER: "/register",
  STAFF_LOGIN: "/staff/login",
  MODERATOR_DASHBOARD: "/moderator",
  MODERATOR_TEAMS: "/moderator/teams",
  MODERATOR_MATCHES: "/moderator/matches",
  MODERATOR_LIVE_SCORE: "/moderator/live-score/:id",
  ADMIN_DASHBOARD: "/admin",
  ADMIN_TOURNAMENTS: "/admin/tournaments",
  ADMIN_USERS: "/admin/users",
  ADMIN_REPORTS: "/admin/reports",
} as const;

export const API_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000/api";
