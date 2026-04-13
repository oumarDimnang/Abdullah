import { useMemo } from "react";
import { Link } from "react-router-dom";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Trophy, Users, Swords, FileText, ArrowRight } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { useLiveMatches } from "@/hooks/useLiveMatches";
import { getMatchResults } from "@/api/matchApi";
import { searchTournaments } from "@/api/tournamentApi";
import { ROUTES } from "@/lib/constants";

export function AdminDashboard() {
  const { matches: liveMatches } = useLiveMatches();
  const { data: matchData } = useFetch(
    () => getMatchResults({ limit: 100 }),
    [],
  );
  const { data: tournamentData } = useFetch(() => searchTournaments({}), []);

  const totalMatches = matchData?.count ?? 0;
  const totalTournaments = tournamentData?.count ?? 0;

  const stats = useMemo(
    () => [
      {
        label: "Tournaments",
        value: totalTournaments,
        icon: Trophy,
        color: "text-primary",
        bg: "bg-primary/10",
      },
      {
        label: "Total Matches",
        value: totalMatches,
        icon: Swords,
        color: "text-warning",
        bg: "bg-warning/10",
      },
      {
        label: "Live Now",
        value: liveMatches.length,
        icon: Users,
        color: "text-live",
        bg: "bg-live/10",
      },
    ],
    [totalTournaments, totalMatches, liveMatches],
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Admin Dashboard</h1>
        <p className="text-sm text-muted-foreground">
          Overview and management portal
        </p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <Card key={s.label}>
            <CardContent className="flex items-center gap-4 p-5">
              <div
                className={`flex size-10 items-center justify-center rounded-lg ${s.bg}`}
              >
                <s.icon className={`size-5 ${s.color}`} />
              </div>
              <div>
                <p className="text-2xl font-bold">{s.value}</p>
                <p className="text-xs text-muted-foreground">{s.label}</p>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Quick links */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Tournaments</CardTitle>
            <CardDescription>Create and manage tournaments</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to={ROUTES.ADMIN_TOURNAMENTS}>
                Manage <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Users</CardTitle>
            <CardDescription>View registered users and staff</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link to={ROUTES.ADMIN_USERS}>
                View Users <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Reports</CardTitle>
            <CardDescription>Tournament reports and statistics</CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild variant="secondary">
              <Link to={ROUTES.ADMIN_REPORTS}>
                <FileText className="mr-2 size-4" /> View Reports
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
