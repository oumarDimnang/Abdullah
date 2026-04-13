import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { TournamentCard } from "@/components/tournament/TournamentCard";
import { useFetch } from "@/hooks/useFetch";
import { searchTournaments } from "@/api/tournamentApi";
import { SPORTS, SPORT_LABELS, SPORT_ICONS } from "@/lib/constants";

export function TournamentsPage() {
  const [sport, setSport] = useState("");
  const [status, setStatus] = useState("");

  const { data, loading } = useFetch(
    () =>
      searchTournaments({
        ...(sport ? { sport } : {}),
        ...(status ? { status } : {}),
      }),
    [sport, status],
  );

  const tournaments = data?.tournaments ?? [];

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Tournaments</h1>
        <p className="text-muted-foreground">
          Browse tournaments across all sports.
        </p>
      </div>

      {/* Filters */}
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

      <div className="flex flex-wrap gap-2">
        {["", "upcoming", "ongoing", "completed"].map((s) => (
          <button
            key={s}
            onClick={() => setStatus(s)}
            className={`rounded-full px-3 py-1.5 text-sm font-medium transition-colors ${
              status === s
                ? "bg-secondary text-secondary-foreground"
                : "bg-muted/50 text-muted-foreground hover:bg-muted"
            }`}
          >
            {s === "" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
          </button>
        ))}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="h-48" />
            </Card>
          ))}
        </div>
      ) : tournaments.length > 0 ? (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tournaments.map((t) => (
            <TournamentCard key={t._id} tournament={t} />
          ))}
        </div>
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-muted-foreground">No tournaments found.</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
