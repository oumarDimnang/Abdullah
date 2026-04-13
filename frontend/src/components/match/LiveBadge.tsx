import { Badge } from "@/components/ui/badge";

export function LiveBadge({ className }: { className?: string }) {
  return (
    <Badge
      className={`gap-1 border-0 bg-live text-live-foreground ${className ?? ""}`}
    >
      <span className="relative flex size-2">
        <span className="absolute inline-flex h-full w-full animate-live-pulse rounded-full bg-live-foreground opacity-75" />
        <span className="relative inline-flex size-2 rounded-full bg-live-foreground" />
      </span>
      LIVE
    </Badge>
  );
}
