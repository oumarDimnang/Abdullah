import { EntityAvatar } from "@/components/ui/entity-avatar";
import type { TopScorer } from "@/types/tournament";

interface TopScorersProps {
  scorers: TopScorer[];
}

export function TopScorers({ scorers }: TopScorersProps) {
  if (scorers.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No scorer data yet.
      </p>
    );
  }

  return (
    <div className="space-y-2">
      {scorers.map((s, idx) => (
        <div
          key={`${s.playerName}-${s.teamId}`}
          className="flex items-center justify-between rounded-lg bg-card px-4 py-3 border border-border/50"
        >
          <div className="flex items-center gap-3">
            <span className="flex size-8 items-center justify-center rounded-full bg-muted text-xs font-bold">
              {idx + 1}
            </span>
            <div>
              <p className="text-sm font-medium">{s.playerName}</p>
              <div className="flex items-center gap-1">
                <EntityAvatar
                  name={s.teamName}
                  imageUrl={s.teamImageUrl}
                  size="xs"
                />
                <p className="text-xs text-muted-foreground">{s.teamName}</p>
              </div>
            </div>
          </div>
          <span className="text-lg font-bold text-primary">
            {s.totalPoints}
          </span>
        </div>
      ))}
    </div>
  );
}
