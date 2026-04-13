interface ScoreDisplayProps {
  homeScore: number;
  awayScore: number;
  isLive?: boolean;
  size?: "sm" | "md" | "lg";
}

const sizeMap = {
  sm: "text-lg font-bold",
  md: "text-2xl font-extrabold",
  lg: "text-4xl font-black",
};

export function ScoreDisplay({
  homeScore,
  awayScore,
  isLive = false,
  size = "md",
}: ScoreDisplayProps) {
  return (
    <div className={`flex items-center gap-2 tabular-nums ${sizeMap[size]}`}>
      <span className={isLive ? "text-foreground" : ""}>{homeScore}</span>
      <span className="text-muted-foreground">-</span>
      <span className={isLive ? "text-foreground" : ""}>{awayScore}</span>
    </div>
  );
}
