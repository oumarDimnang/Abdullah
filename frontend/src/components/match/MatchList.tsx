import type { Match } from "@/types/match";
import { MatchCard } from "./MatchCard";

interface MatchListProps {
  matches: Match[];
  compact?: boolean;
  emptyMessage?: string;
}

export function MatchList({
  matches,
  compact = false,
  emptyMessage = "No matches found",
}: MatchListProps) {
  if (matches.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-center text-muted-foreground">
        <p>{emptyMessage}</p>
      </div>
    );
  }

  if (compact) {
    return (
      <div className="divide-y divide-border/50">
        {matches.map((m) => (
          <MatchCard key={m._id} match={m} compact />
        ))}
      </div>
    );
  }

  return (
    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {matches.map((m) => (
        <MatchCard key={m._id} match={m} />
      ))}
    </div>
  );
}
