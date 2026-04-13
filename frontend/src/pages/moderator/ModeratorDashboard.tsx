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
import { Badge } from "@/components/ui/badge";
import { Users, Swords, Radio, ArrowRight } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { useLiveMatches } from "@/hooks/useLiveMatches";
import { getMatchResults } from "@/api/matchApi";
import { searchTournaments } from "@/api/tournamentApi";
import { ROUTES } from "@/lib/constants";

export function ModeratorDashboard() {
  const { matches: liveMatches } = useLiveMatches();
  const { data: recentData } = useFetch(
    () => getMatchResults({ limit: 5 }),
    [],
  );
  const { data: tournamentData } = useFetch(
    () => searchTournaments({ status: "ongoing" }),
    [],
  );

  const recentMatches = recentData?.matches ?? [];
  const activeTournaments = tournamentData?.tournaments ?? [];

  const stats = useMemo(() => {
    return [
      {
        label: "Live Matches",
        value: liveMatches.length,
        icon: Radio,
        color: "text-live",
        bg: "bg-live/10",
      },
      {
        label: "Active Tournaments",
        value: activeTournaments.length,
        icon: Swords,
        color: "text-primary",
        bg: "bg-primary/10",
      },
      {
        label: "Recent Matches",
        value: recentMatches.length,
        icon: Users,
        color: "text-warning",
        bg: "bg-warning/10",
      },
    ];
  }, [liveMatches, recentMatches, activeTournaments]);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">
          Moderator Dashboard
        </h1>
        <p className="text-sm text-muted-foreground">
          Manage teams, matches and live scores
        </p>
      </div>

      {/* Quick stats */}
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

      {/* Quick actions */}
      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle className="text-base">Team Management</CardTitle>
            <CardDescription>
              Create and manage teams &amp; rosters
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to={ROUTES.MODERATOR_TEAMS}>
                Manage Teams <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="text-base">Match Management</CardTitle>
            <CardDescription>
              Create fixtures and update live scores
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Button asChild>
              <Link to={ROUTES.MODERATOR_MATCHES}>
                Manage Matches <ArrowRight className="ml-2 size-4" />
              </Link>
            </Button>
          </CardContent>
        </Card>
      </div>

      {/* Live matches quick view */}
      {liveMatches.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CardTitle className="text-base">Live Now</CardTitle>
              <Badge className="bg-live text-live-foreground">
                {liveMatches.length}
              </Badge>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {liveMatches.map((m) => (
              <div
                key={m._id}
                className="flex items-center justify-between rounded-lg border p-3"
              >
                <div className="text-sm">
                  <span className="font-medium">
                    {m.homeTeam?.name ?? "TBD"}
                  </span>
                  <span className="mx-2 text-muted-foreground">vs</span>
                  <span className="font-medium">
                    {m.awayTeam?.name ?? "TBD"}
                  </span>
                </div>
                <div className="flex items-center gap-3">
                  <span className="font-bold">
                    {m.homeScore ?? 0} - {m.awayScore ?? 0}
                  </span>
                  <Button size="sm" variant="outline" asChild>
                    <Link to={`${ROUTES.MODERATOR_MATCHES}/${m._id}/live`}>
                      Update
                    </Link>
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
