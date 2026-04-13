import { useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MatchList } from "@/components/match/MatchList";
import { useFetch } from "@/hooks/useFetch";
import { useLiveMatches } from "@/hooks/useLiveMatches";
import { getMatchResults } from "@/api/matchApi";
import { SPORTS, SPORT_LABELS, SPORT_ICONS } from "@/lib/constants";
import { Radio } from "lucide-react";

export function MatchesPage() {
  const [searchParams] = useSearchParams();
  const initialSport = searchParams.get("sport") ?? "";
  const initialStatus = searchParams.get("status") ?? "";
  const [sport, setSport] = useState(initialSport);
  const [tab, setTab] = useState(
    initialStatus === "in_progress" ? "live" : "scores",
  );

  const { matches: liveMatches, loading: liveLoading } = useLiveMatches(
    sport || undefined,
  );

  const { data: completedData, loading: completedLoading } = useFetch(
    () => getMatchResults({ status: "completed", ...(sport ? { sport } : {}) }),
    [sport],
  );

  const { data: scheduledData, loading: scheduledLoading } = useFetch(
    () => getMatchResults({ status: "scheduled", ...(sport ? { sport } : {}) }),
    [sport],
  );

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Matches</h1>
        <p className="text-muted-foreground">
          Follow all scores and upcoming fixtures.
        </p>
      </div>

      {/* Sport filter */}
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setSport("")}
          className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
            sport === ""
              ? "bg-primary text-primary-foreground"
              : "bg-muted text-muted-foreground hover:bg-muted/80"
          }`}
        >
          All Sports
        </button>
        {SPORTS.map((s) => (
          <button
            key={s}
            onClick={() => setSport(s)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              sport === s
                ? "bg-primary text-primary-foreground"
                : "bg-muted text-muted-foreground hover:bg-muted/80"
            }`}
          >
            {SPORT_ICONS[s]} {SPORT_LABELS[s]}
          </button>
        ))}
      </div>

      {/* Tabs */}
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList>
          <TabsTrigger value="live" className="gap-1.5">
            <Radio className="size-3.5" />
            Live {liveMatches.length > 0 && `(${liveMatches.length})`}
          </TabsTrigger>
          <TabsTrigger value="scores">Scores</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-4">
          {liveLoading ? (
            <Card className="animate-pulse">
              <CardContent className="h-48" />
            </Card>
          ) : (
            <MatchList
              matches={liveMatches}
              emptyMessage="No live matches right now."
            />
          )}
        </TabsContent>

        <TabsContent value="scores" className="mt-4">
          {completedLoading ? (
            <Card className="animate-pulse">
              <CardContent className="h-48" />
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <MatchList
                  matches={completedData?.matches ?? []}
                  compact
                  emptyMessage="No completed matches yet."
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-4">
          {scheduledLoading ? (
            <Card className="animate-pulse">
              <CardContent className="h-48" />
            </Card>
          ) : (
            <Card>
              <CardContent className="p-0">
                <MatchList
                  matches={scheduledData?.matches ?? []}
                  compact
                  emptyMessage="No upcoming matches."
                />
              </CardContent>
            </Card>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
