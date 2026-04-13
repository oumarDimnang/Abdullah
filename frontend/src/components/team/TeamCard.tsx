import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import type { Team } from "@/types/team";
import { Users } from "lucide-react";

interface TeamCardProps {
  team: Team;
}

export function TeamCard({ team }: TeamCardProps) {
  return (
    <Card>
      <CardHeader className="pb-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <EntityAvatar
              name={team.name}
              imageUrl={team.image_url}
              size="sm"
            />
            <CardTitle className="text-base">{team.name}</CardTitle>
          </div>
          <div className="flex items-center gap-1 text-xs text-muted-foreground">
            <Users className="size-3" />
            <span>{team.roster.length}</span>
          </div>
        </div>
        {team.coachName && (
          <p className="text-xs text-muted-foreground">
            Coach: {team.coachName}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <RosterList roster={team.roster} />
      </CardContent>
    </Card>
  );
}

export function RosterList({ roster }: { roster: Team["roster"] }) {
  if (roster.length === 0) {
    return (
      <p className="text-xs text-muted-foreground">No players added yet.</p>
    );
  }

  return (
    <ul className="space-y-1.5">
      {roster.map((p, i) => (
        <li key={i} className="flex items-center gap-2 text-sm">
          <span className="flex size-6 items-center justify-center rounded-full bg-muted text-xs font-medium">
            {i + 1}
          </span>
          <span>{p.fullName}</span>
        </li>
      ))}
    </ul>
  );
}
