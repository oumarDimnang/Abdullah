import { useCallback, useEffect, useRef, useState } from "react";
import { getLiveMatches } from "@/api/matchApi";
import type { Match } from "@/types/match";

const POLL_INTERVAL = 15_000; // 15 seconds

export function useLiveMatches(sport?: string) {
  const [matches, setMatches] = useState<Match[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const fetchLive = useCallback(async () => {
    try {
      setError(null);
      const res = await getLiveMatches(sport);
      setMatches(res.data.matches);
    } catch (err: unknown) {
      setError(
        err instanceof Error ? err.message : "Failed to fetch live matches",
      );
    } finally {
      setLoading(false);
    }
  }, [sport]);

  useEffect(() => {
    fetchLive();
    intervalRef.current = setInterval(fetchLive, POLL_INTERVAL);
    return () => {
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchLive]);

  return { matches, loading, error, refetch: fetchLive };
}
