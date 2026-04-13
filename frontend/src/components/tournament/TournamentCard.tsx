import { Link } from "react-router-dom";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarDays, MapPin } from "lucide-react";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import type { Tournament } from "@/types/tournament";
import {
  SPORT_ICONS,
  SPORT_LABELS,
  TOURNAMENT_STATUS_LABELS,
} from "@/lib/constants";

interface TournamentCardProps {
  tournament: Tournament;
}

export function TournamentCard({ tournament }: TournamentCardProps) {
  const statusColors: Record<string, string> = {
    upcoming: "bg-chart-4/15 text-chart-4 border-chart-4/30",
    ongoing: "bg-live/15 text-live border-live/30",
    completed: "bg-muted text-muted-foreground border-border",
    cancelled: "bg-destructive/15 text-destructive border-destructive/30",
  };

  return (
    <Card className="overflow-hidden transition-all hover:shadow-md">
      <CardContent className="p-0">
        <div className="flex items-center justify-between border-b border-border/50 px-4 py-2">
          <div className="flex items-center gap-2">
            <span>{SPORT_ICONS[tournament.sport]}</span>
            <span className="text-xs font-medium">
              {SPORT_LABELS[tournament.sport]}
            </span>
          </div>
          <Badge
            variant="outline"
            className={`text-xs ${statusColors[tournament.status] ?? ""}`}
          >
            {TOURNAMENT_STATUS_LABELS[tournament.status]}
          </Badge>
        </div>

        <div className="p-4">
          <div className="flex items-center gap-3">
            <EntityAvatar
              name={tournament.name}
              imageUrl={tournament.image_url}
              size="sm"
            />
            <h3 className="font-semibold">{tournament.name}</h3>
          </div>
          {tournament.description && (
            <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
              {tournament.description}
            </p>
          )}

          <div className="mt-3 flex flex-col gap-1.5 text-xs text-muted-foreground">
            <div className="flex items-center gap-1.5">
              <CalendarDays className="size-3.5" />
              <span>
                {new Date(tournament.startDate).toLocaleDateString()} –{" "}
                {new Date(tournament.endDate).toLocaleDateString()}
              </span>
            </div>
            {tournament.location && (
              <div className="flex items-center gap-1.5">
                <MapPin className="size-3.5" />
                <span>{tournament.location}</span>
              </div>
            )}
          </div>
        </div>

        <div className="border-t border-border/50 px-4 py-2">
          <Link to={`/tournaments/${tournament._id}`}>
            <Button variant="secondary" className="w-full" size="sm">
              View Details
            </Button>
          </Link>
        </div>
      </CardContent>
    </Card>
  );
}
