import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LiveBadge } from "./LiveBadge";
import { ScoreDisplay } from "./ScoreDisplay";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import type { Match } from "@/types/match";
import { MATCH_STATUS_LABELS, SPORT_ICONS } from "@/lib/constants";

interface MatchCardProps {
  match: Match;
  compact?: boolean;
}

export function MatchCard({ match, compact = false }: MatchCardProps) {
  const isLive = match.status === "in_progress";
  const isCompleted = match.status === "completed";

  if (compact) {
    return (
      <Link to={`/matches/${match._id}`}>
        <div className="flex items-center justify-between rounded-lg px-3 py-2.5 transition-colors hover:bg-muted/50">
          <div className="flex flex-1 items-center gap-3">
            <div className="w-10 text-center">
              {isLive ? (
                <LiveBadge className="text-[10px] px-1.5 py-0" />
              ) : (
                <span className="text-xs text-muted-foreground">
                  {MATCH_STATUS_LABELS[match.status]}
                </span>
              )}
            </div>
            <div className="flex flex-1 flex-col gap-1">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <EntityAvatar
                    name={match.homeTeam.name}
                    imageUrl={match.homeTeam.image_url}
                    size="xs"
                  />
                  <span className="text-sm font-medium">
                    {match.homeTeam.name}
                  </span>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums ${isLive ? "text-foreground" : ""}`}
                >
                  {match.homeScore}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-1.5">
                  <EntityAvatar
                    name={match.awayTeam.name}
                    imageUrl={match.awayTeam.image_url}
                    size="xs"
                  />
                  <span className="text-sm font-medium">
                    {match.awayTeam.name}
                  </span>
                </div>
                <span
                  className={`text-sm font-bold tabular-nums ${isLive ? "text-foreground" : ""}`}
                >
                  {match.awayScore}
                </span>
              </div>
            </div>
          </div>
        </div>
      </Link>
    );
  }

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardContent className="p-0">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-2">
          <div className="flex items-center gap-2">
            <span>{SPORT_ICONS[match.sport]}</span>
            <span className="text-xs text-muted-foreground">
              {match.tournament.name}
            </span>
          </div>
          {isLive ? (
            <LiveBadge />
          ) : (
            <Badge variant="secondary" className="text-xs">
              {MATCH_STATUS_LABELS[match.status]}
            </Badge>
          )}
        </div>

        {/* Score area */}
        <div className="flex items-center justify-center gap-6 px-4 py-5">
          {/* Home */}
          <div className="flex flex-col items-center gap-2 text-center">
            <EntityAvatar
              name={match.homeTeam.name}
              imageUrl={match.homeTeam.image_url}
              size="md"
            />
            <span className="max-w-20 truncate text-xs font-medium">
              {match.homeTeam.name}
            </span>
          </div>

          {/* Score */}
          <ScoreDisplay
            homeScore={match.homeScore}
            awayScore={match.awayScore}
            isLive={isLive}
            size="lg"
          />

          {/* Away */}
          <div className="flex flex-col items-center gap-2 text-center">
            <EntityAvatar
              name={match.awayTeam.name}
              imageUrl={match.awayTeam.image_url}
              size="md"
            />
            <span className="max-w-20 truncate text-xs font-medium">
              {match.awayTeam.name}
            </span>
          </div>
        </div>

        {/* Footer */}
        <div className="border-t border-border/50 px-4 py-2">
          <Link to={`/matches/${match._id}`}>
            <Button
              variant={isLive ? "default" : "secondary"}
              className="w-full"
              size="sm"
            >
              {isLive ? "Watch Live" : isCompleted ? "Details" : "Preview"}
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
