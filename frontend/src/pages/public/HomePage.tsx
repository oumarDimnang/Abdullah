import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { MatchCard } from "@/components/match/MatchCard";
import { MatchList } from "@/components/match/MatchList";
import { useLiveMatches } from "@/hooks/useLiveMatches";
import { useFetch } from "@/hooks/useFetch";
import { getMatchResults } from "@/api/matchApi";
import { searchTournaments } from "@/api/tournamentApi";
import { ROUTES, SPORT_ICONS, SPORT_LABELS, SPORTS } from "@/lib/constants";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { ArrowRight, Trophy, CalendarDays, Radio } from "lucide-react";

export function HomePage() {
  const { matches: liveMatches, loading: liveLoading } = useLiveMatches();
  const { data: recentData, loading: recentLoading } = useFetch(
    () => getMatchResults({ status: "completed" }),
    [],
  );
  const { data: tournamentData } = useFetch(
    () => searchTournaments({ status: "ongoing" }),
    [],
  );

  const recentMatches = recentData?.matches.slice(0, 6) ?? [];
  const tournaments = tournamentData?.tournaments.slice(0, 4) ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-8">
      {/* Hero */}
      <section className="rounded-2xl bg-linear-to-br from-primary/10 via-background to-primary/5 p-6 sm:p-10">
        <div className="max-w-2xl">
          <h1 className="text-3xl font-black tracking-tight sm:text-4xl lg:text-5xl">
            Live Scores &<br />
            <span className="text-primary">Results</span>
          </h1>
          <p className="mt-3 text-muted-foreground sm:text-lg">
            Follow football, basketball, volleyball and padel scores in
            real-time.
          </p>
          <div className="mt-6 flex flex-wrap gap-2">
            {SPORTS.map((s) => (
              <Link key={s} to={`${ROUTES.MATCHES}?sport=${s}`}>
                <Badge
                  variant="secondary"
                  className="cursor-pointer gap-1.5 px-3 py-1.5 text-sm hover:bg-muted"
                >
                  <span>{SPORT_ICONS[s]}</span>
                  {SPORT_LABELS[s]}
                </Badge>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Live Now */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Radio className="size-5 text-live" />
            <h2 className="text-xl font-bold">Live Now</h2>
            {liveMatches.length > 0 && (
              <Badge variant="secondary" className="text-xs">
                {liveMatches.length}
              </Badge>
            )}
          </div>
          <Link to={`${ROUTES.MATCHES}?status=in_progress`}>
            <Button variant="ghost" size="sm" className="gap-1">
              See More <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        {liveLoading ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <Card key={i} className="animate-pulse">
                <CardContent className="h-48" />
              </Card>
            ))}
          </div>
        ) : liveMatches.length > 0 ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {liveMatches.slice(0, 6).map((m) => (
              <MatchCard key={m._id} match={m} />
            ))}
          </div>
        ) : (
          <Card>
            <CardContent className="flex flex-col items-center justify-center py-10 text-center">
              <Radio className="mb-2 size-8 text-muted-foreground" />
              <p className="text-muted-foreground">
                No live matches right now.
              </p>
              <p className="text-sm text-muted-foreground">Check back later!</p>
            </CardContent>
          </Card>
        )}
      </section>

      {/* Recent Scores */}
      <section>
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <CalendarDays className="size-5" />
            <h2 className="text-xl font-bold">Recent Scores</h2>
          </div>
          <Link to={ROUTES.MATCHES}>
            <Button variant="ghost" size="sm" className="gap-1">
              All Matches <ArrowRight className="size-4" />
            </Button>
          </Link>
        </div>

        {recentLoading ? (
          <Card className="animate-pulse">
            <CardContent className="h-48" />
          </Card>
        ) : (
          <Card>
            <CardContent className="p-0">
              <MatchList matches={recentMatches} compact />
            </CardContent>
          </Card>
        )}
      </section>

      {/* Ongoing Tournaments */}
      {tournaments.length > 0 && (
        <section>
          <div className="mb-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Trophy className="size-5" />
              <h2 className="text-xl font-bold">Ongoing Tournaments</h2>
            </div>
            <Link to={ROUTES.TOURNAMENTS}>
              <Button variant="ghost" size="sm" className="gap-1">
                All Tournaments <ArrowRight className="size-4" />
              </Button>
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {tournaments.map((t) => (
              <Card key={t._id} className="transition-all hover:shadow-md">
                <CardHeader className="pb-2">
                  <div className="flex items-center gap-2">
                    <EntityAvatar
                      name={t.name}
                      imageUrl={t.image_url}
                      size="sm"
                    />
                    <CardTitle className="text-sm">{t.name}</CardTitle>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link to={`/tournaments/${t._id}`}>
                    <Button variant="secondary" size="sm" className="w-full">
                      View
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
