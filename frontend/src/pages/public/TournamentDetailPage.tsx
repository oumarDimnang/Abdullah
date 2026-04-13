import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { StandingsTable } from "@/components/tournament/StandingsTable";
import { TopScorers } from "@/components/tournament/TopScorers";
import { MatchList } from "@/components/match/MatchList";
import { TeamCard } from "@/components/team/TeamCard";
import { useFetch } from "@/hooks/useFetch";
import {
  getTournamentDetails,
  getTournamentStandings,
  getTopScorers,
  getTournamentTeams,
  getTournamentMatches,
} from "@/api/tournamentApi";
import {
  SPORT_ICONS,
  SPORT_LABELS,
  TOURNAMENT_STATUS_LABELS,
} from "@/lib/constants";
import { CalendarDays, MapPin, Users, Trophy } from "lucide-react";
import { EntityAvatar } from "@/components/ui/entity-avatar";

export function TournamentDetailPage() {
  const { id } = useParams<{ id: string }>();

  const { data: detailData, loading: detailLoading } = useFetch(
    () => getTournamentDetails(id!),
    [id],
  );
  const { data: standingsData } = useFetch(
    () => getTournamentStandings(id!),
    [id],
  );
  const { data: scorersData } = useFetch(() => getTopScorers(id!), [id]);
  const { data: teamsData } = useFetch(() => getTournamentTeams(id!), [id]);
  const { data: matchesData } = useFetch(() => getTournamentMatches(id!), [id]);

  if (detailLoading) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10">
        <Card className="animate-pulse">
          <CardContent className="h-64" />
        </Card>
      </div>
    );
  }

  if (!detailData?.tournament) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-10 text-center">
        <p className="text-muted-foreground">Tournament not found.</p>
      </div>
    );
  }

  const t = detailData.tournament;
  const summary = detailData.summary;

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 space-y-6">
      {/* Header */}
      <Card>
        <CardContent className="p-6">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <div className="flex items-center gap-2 mb-2">
                <EntityAvatar name={t.name} imageUrl={t.image_url} size="md" />
                <span className="text-2xl">{SPORT_ICONS[t.sport]}</span>
                <Badge variant="secondary">{SPORT_LABELS[t.sport]}</Badge>
                <Badge variant="outline">
                  {TOURNAMENT_STATUS_LABELS[t.status]}
                </Badge>
              </div>
              <h1 className="text-2xl font-bold">{t.name}</h1>
              {t.description && (
                <p className="mt-1 text-muted-foreground">{t.description}</p>
              )}
              <div className="mt-3 flex flex-wrap gap-4 text-sm text-muted-foreground">
                <span className="flex items-center gap-1.5">
                  <CalendarDays className="size-4" />
                  {new Date(t.startDate).toLocaleDateString()} –{" "}
                  {new Date(t.endDate).toLocaleDateString()}
                </span>
                {t.location && (
                  <span className="flex items-center gap-1.5">
                    <MapPin className="size-4" />
                    {t.location}
                  </span>
                )}
              </div>
            </div>
            <div className="flex gap-4 text-center">
              <div>
                <p className="text-2xl font-bold">{summary.teamsCount}</p>
                <p className="text-xs text-muted-foreground">Teams</p>
              </div>
              <div>
                <p className="text-2xl font-bold">{summary.completedMatches}</p>
                <p className="text-xs text-muted-foreground">Played</p>
              </div>
              <div>
                <p className="text-2xl font-bold text-live">
                  {summary.liveMatches}
                </p>
                <p className="text-xs text-muted-foreground">Live</p>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <Tabs defaultValue="standings">
        <TabsList>
          <TabsTrigger value="standings" className="gap-1.5">
            <Trophy className="size-3.5" />
            Standings
          </TabsTrigger>
          <TabsTrigger value="matches">Matches</TabsTrigger>
          <TabsTrigger value="top-scorers">Top Scorers</TabsTrigger>
          <TabsTrigger value="teams" className="gap-1.5">
            <Users className="size-3.5" />
            Teams
          </TabsTrigger>
        </TabsList>

        <TabsContent value="standings" className="mt-4">
          <StandingsTable standings={standingsData?.standings ?? []} />
        </TabsContent>

        <TabsContent value="matches" className="mt-4">
          <Card>
            <CardContent className="p-0">
              <MatchList
                matches={matchesData?.matches ?? []}
                compact
                emptyMessage="No matches scheduled."
              />
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="top-scorers" className="mt-4">
          <TopScorers scorers={scorersData?.topScorers ?? []} />
        </TabsContent>

        <TabsContent value="teams" className="mt-4">
          {(teamsData?.teams.length ?? 0) > 0 ? (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {teamsData!.teams.map((team) => (
                <TeamCard key={team._id} team={team} />
              ))}
            </div>
          ) : (
            <p className="py-8 text-center text-muted-foreground">
              No teams yet.
            </p>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
