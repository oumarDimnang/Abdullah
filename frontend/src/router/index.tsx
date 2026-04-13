import { createBrowserRouter } from "react-router-dom";

/* Layouts */
import { PageLayout } from "@/components/layout/PageLayout";
import { ModeratorLayout } from "@/components/layout/ModeratorLayout";
import { AdminLayout } from "@/components/layout/AdminLayout";

/* Guards */
import { ProtectedRoute } from "./ProtectedRoute";
import { RoleRoute } from "./RoleRoute";

/* Public pages */
import { HomePage } from "@/pages/public/HomePage";
import { MatchesPage } from "@/pages/public/MatchesPage";
import { MatchDetailPage } from "@/pages/public/MatchDetailPage";
import { TournamentsPage } from "@/pages/public/TournamentsPage";
import { TournamentDetailPage } from "@/pages/public/TournamentDetailPage";

/* Auth pages */
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { StaffLoginPage } from "@/pages/auth/StaffLoginPage";

/* Moderator pages */
import { ModeratorDashboard } from "@/pages/moderator/ModeratorDashboard";
import { ManageTeams } from "@/pages/moderator/ManageTeams";
import { ManageMatches } from "@/pages/moderator/ManageMatches";
import { LiveScoreUpdate } from "@/pages/moderator/LiveScoreUpdate";

/* Admin pages */
import { AdminDashboard } from "@/pages/admin/AdminDashboard";
import { ManageTournaments } from "@/pages/admin/ManageTournaments";
import { ManageUsers } from "@/pages/admin/ManageUsers";
import { Reports } from "@/pages/admin/Reports";

export const router = createBrowserRouter([
  {
    element: <PageLayout />,
    children: [
      /* ── Public ─────────────────────────────────── */
      { index: true, element: <HomePage /> },
      { path: "matches", element: <MatchesPage /> },
      { path: "matches/:id", element: <MatchDetailPage /> },
      { path: "tournaments", element: <TournamentsPage /> },
      { path: "tournaments/:id", element: <TournamentDetailPage /> },

      /* ── Auth ───────────────────────────────────── */
      { path: "login", element: <LoginPage /> },
      { path: "register", element: <RegisterPage /> },
      { path: "staff/login", element: <StaffLoginPage /> },
    ],
  },

  /* ── Moderator ────────────────────────────────── */
  {
    path: "moderator",
    element: (
      <ProtectedRoute>
        <RoleRoute roles={["moderator", "admin"]}>
          <ModeratorLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <ModeratorDashboard /> },
      { path: "teams", element: <ManageTeams /> },
      { path: "matches", element: <ManageMatches /> },
      { path: "matches/:id/live", element: <LiveScoreUpdate /> },
    ],
  },

  /* ── Admin ────────────────────────────────────── */
  {
    path: "admin",
    element: (
      <ProtectedRoute>
        <RoleRoute roles={["admin"]}>
          <AdminLayout />
        </RoleRoute>
      </ProtectedRoute>
    ),
    children: [
      { index: true, element: <AdminDashboard /> },
      { path: "tournaments", element: <ManageTournaments /> },
      { path: "users", element: <ManageUsers /> },
      { path: "reports", element: <Reports /> },
    ],
  },
]);
