import { useParams } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { LiveBadge } from "@/components/match/LiveBadge";
import { ScoreDisplay } from "@/components/match/ScoreDisplay";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { useFetch } from "@/hooks/useFetch";
import { getMatchById } from "@/api/matchApi";
import { MATCH_STATUS_LABELS, SPORT_ICONS } from "@/lib/constants";

export function MatchDetailPage() {
  const { id } = useParams<{ id: string }>();
  const { data, loading, error } = useFetch(() => getMatchById(id!), [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10">
        <Card className="animate-pulse">
          <CardContent className="h-64" />
        </Card>
      </div>
    );
  }

  if (error || !data?.match) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-10 text-center">
        <p className="text-muted-foreground">Match not found.</p>
      </div>
    );
  }

  const match = data.match;
  const isLive = match.status === "in_progress";

  return (
    <div className="mx-auto max-w-3xl px-4 py-6 sm:px-6 space-y-6">
      {/* Match header card */}
      <Card className="overflow-hidden">
        <CardContent className="p-0">
          {/* Tournament bar */}
          <div className="flex items-center justify-between border-b border-border/50 px-4 py-2.5 bg-muted/30">
            <div className="flex items-center gap-2">
              <span>{SPORT_ICONS[match.sport]}</span>
              <span className="text-sm font-medium">
                {match.tournament.name}
              </span>
            </div>
            {isLive ? (
              <LiveBadge />
            ) : (
              <Badge variant="secondary">
                {MATCH_STATUS_LABELS[match.status]}
              </Badge>
            )}
          </div>

          {/* Score */}
          <div className="flex items-center justify-center gap-8 px-6 py-8 sm:py-12">
            <div className="flex flex-col items-center gap-3 text-center">
              <EntityAvatar
                name={match.homeTeam.name}
                imageUrl={match.homeTeam.image_url}
                size="lg"
              />
              <span className="max-w-24 text-sm font-semibold">
                {match.homeTeam.name}
              </span>
            </div>

            <ScoreDisplay
              homeScore={match.homeScore}
              awayScore={match.awayScore}
              isLive={isLive}
              size="lg"
            />

            <div className="flex flex-col items-center gap-3 text-center">
              <EntityAvatar
                name={match.awayTeam.name}
                imageUrl={match.awayTeam.image_url}
                size="lg"
              />
              <span className="max-w-24 text-sm font-semibold">
                {match.awayTeam.name}
              </span>
            </div>
          </div>

          {/* Match info */}
          <div className="border-t border-border/50 px-6 py-3 text-center text-xs text-muted-foreground space-y-1">
            <p>{new Date(match.scheduledAt).toLocaleString()}</p>
            {match.venue && <p>{match.venue}</p>}
          </div>
        </CardContent>
      </Card>

      {/* Scorers */}
      {match.scorers.length > 0 && (
        <Card>
          <CardContent className="p-4">
            <h3 className="mb-3 font-semibold">Scorers</h3>
            <div className="space-y-2">
              {match.scorers.map((s, i) => (
                <div
                  key={i}
                  className="flex items-center justify-between rounded-lg bg-muted/30 px-3 py-2"
                >
                  <span className="text-sm font-medium">{s.playerName}</span>
                  <Badge variant="secondary">{s.points} pts</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Rosters */}
      <div className="grid gap-4 sm:grid-cols-2">
        {[match.homeTeam, match.awayTeam].map((team) => (
          <Card key={team._id}>
            <CardContent className="p-4">
              <h3 className="mb-3 font-semibold">{team.name}</h3>
              {team.roster && team.roster.length > 0 ? (
                <ul className="space-y-1.5">
                  {team.roster.map((p, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm">
                      <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs">
                        {i + 1}
                      </span>
                      {p.fullName}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-xs text-muted-foreground">No roster data.</p>
              )}
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
