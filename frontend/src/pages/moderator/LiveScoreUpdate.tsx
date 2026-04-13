import { useCallback, useEffect, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  ArrowLeft,
  Play,
  Pause,
  SkipForward,
  Undo2,
  Trophy,
  Clock,
  AlertCircle,
  CircleDot,
  Timer,
} from "lucide-react";
import { LiveBadge } from "@/components/match/LiveBadge";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import {
  getMatchById,
  startMatch,
  pauseMatch,
  resumeMatch,
  endPeriod,
  startPeriod,
  logMatchEvent,
  undoLastEvent,
  endMatch,
} from "@/api/matchApi";
import { ROUTES } from "@/lib/constants";
import type { Match, MatchEvent } from "@/types/match";

/* ── Sport-specific event configs ────────────────────────────── */
const FOOTBALL_EVENTS = [
  { type: "goal", label: "⚽ Goal", needsPlayer: true, needsTeam: true },
  {
    type: "own_goal",
    label: "🔴 Own Goal",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "penalty_goal",
    label: "🎯 Penalty Goal",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "free_kick_goal",
    label: "🥅 Free Kick Goal",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "yellow_card",
    label: "🟨 Yellow Card",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "red_card",
    label: "🟥 Red Card",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "substitution",
    label: "🔄 Substitution",
    needsPlayer: true,
    needsTeam: true,
  },
];

const BASKETBALL_EVENTS = [
  { type: "3pt", label: "🏀 3-Point Shot", needsPlayer: true, needsTeam: true },
  { type: "2pt", label: "🏀 2-Point Shot", needsPlayer: true, needsTeam: true },
  {
    type: "free_throw",
    label: "🎯 Free Throw",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "missed_free_throw",
    label: "❌ Missed FT",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "personal_foul",
    label: "⚠️ Personal Foul",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "technical_foul",
    label: "🚫 Technical Foul",
    needsPlayer: true,
    needsTeam: true,
  },
  { type: "timeout", label: "⏸️ Timeout", needsPlayer: false, needsTeam: true },
];

const VOLLEYBALL_EVENTS = [
  { type: "ace", label: "🎯 Ace", needsPlayer: true, needsTeam: true },
  {
    type: "attack_kill",
    label: "💥 Attack Kill",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "block_point",
    label: "🧱 Block Point",
    needsPlayer: true,
    needsTeam: true,
  },
  {
    type: "opponent_error",
    label: "❌ Opponent Error",
    needsPlayer: false,
    needsTeam: true,
  },
  {
    type: "service_error",
    label: "🔴 Service Error",
    needsPlayer: true,
    needsTeam: true,
  },
];

const PADEL_EVENTS = [
  {
    type: "point_won",
    label: "🎾 Point Won",
    needsPlayer: false,
    needsTeam: true,
  },
  {
    type: "serve_ace",
    label: "🎯 Serve Ace",
    needsPlayer: false,
    needsTeam: true,
  },
  {
    type: "double_fault",
    label: "❌ Double Fault",
    needsPlayer: false,
    needsTeam: true,
  },
];

function getEventConfig(sport: string) {
  switch (sport) {
    case "football":
      return FOOTBALL_EVENTS;
    case "basketball":
      return BASKETBALL_EVENTS;
    case "volleyball":
      return VOLLEYBALL_EVENTS;
    case "padel":
      return PADEL_EVENTS;
    default:
      return [];
  }
}

/** Format elapsed seconds as MM:SS */
function formatElapsed(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

/* ═══════════════════════════════════════════════════════════════════════ */

export function LiveScoreUpdate() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [match, setMatch] = useState<Match | null>(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);

  /* event form */
  const [selectedEventType, setSelectedEventType] = useState("");
  const [eventTeam, setEventTeam] = useState<"home" | "away">("home");
  const [eventPlayer, setEventPlayer] = useState("");
  const [eventMinute, setEventMinute] = useState<number | "">("");
  const [eventDescription, setEventDescription] = useState("");

  /* elapsed clock */
  const [elapsed, setElapsed] = useState(0);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /* ── Fetch ────────────────────────────────────────────────── */
  const fetchMatch = useCallback(async () => {
    if (!id) return;
    try {
      const res = await getMatchById(id);
      setMatch(res.data.match);
    } catch {
      /* skip */
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchMatch();
  }, [fetchMatch]);

  /* ── Elapsed clock ticker ─────────────────────────────────── */
  useEffect(() => {
    if (timerRef.current) clearInterval(timerRef.current);
    if (!match?.matchState) return;

    const st = match.matchState;
    const base = st.elapsedSeconds || 0;

    if (st.clockRunning && st.startedAt) {
      const started = new Date(st.startedAt).getTime();
      const tick = () => {
        const delta = Math.round((Date.now() - started) / 1000);
        setElapsed(base + delta);
      };
      tick();
      timerRef.current = setInterval(tick, 1000);
    } else {
      setElapsed(base);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [match]);

  /* ── Action wrapper (shows loading, re-fetches) ──────────── */
  const act = async (fn: () => Promise<unknown>) => {
    setBusy(true);
    try {
      await fn();
      await fetchMatch();
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Action failed";
      alert(msg);
    } finally {
      setBusy(false);
    }
  };

  /* ── Handlers ─────────────────────────────────────────────── */
  const handleStart = () => act(() => startMatch(id!));
  const handlePause = () => act(() => pauseMatch(id!));
  const handleResume = () => act(() => resumeMatch(id!));
  const handleEndPeriod = () => act(() => endPeriod(id!));
  const handleStartPeriod = () => act(() => startPeriod(id!));
  const handleUndo = () => {
    if (!confirm("Undo the last event?")) return;
    act(() => undoLastEvent(id!));
  };
  const handleEndMatch = () => {
    if (!confirm("End this match? This cannot be undone.")) return;
    act(async () => {
      await endMatch(id!);
      navigate(ROUTES.MODERATOR_MATCHES);
    });
  };

  const handleLogEvent = () => {
    if (!selectedEventType || !match) return;
    const teamId =
      eventTeam === "home" ? match.homeTeam._id : match.awayTeam._id;
    act(async () => {
      await logMatchEvent(id!, {
        type: selectedEventType,
        team: teamId,
        playerName: eventPlayer || undefined,
        description: eventDescription || undefined,
        matchMinute: eventMinute !== "" ? Number(eventMinute) : undefined,
      });
      setSelectedEventType("");
      setEventPlayer("");
      setEventMinute("");
      setEventDescription("");
    });
  };

  /* ── Loading / not found ──────────────────────────────────── */
  if (loading) return <p className="p-6 text-muted-foreground">Loading…</p>;
  if (!match)
    return <p className="p-6 text-muted-foreground">Match not found.</p>;

  const homeName = match.homeTeam?.name ?? "Home";
  const awayName = match.awayTeam?.name ?? "Away";
  const isLive = match.status === "in_progress";
  const isScheduled = match.status === "scheduled";
  const isCompleted = match.status === "completed";
  const st = match.matchState ?? ({} as Match["matchState"]);
  const events: MatchEvent[] = match.events ?? [];
  const eventConfig = getEventConfig(match.sport);
  const currentEvent = eventConfig.find((e) => e.type === selectedEventType);
  const roster =
    eventTeam === "home"
      ? (match.homeTeam?.roster ?? [])
      : (match.awayTeam?.roster ?? []);

  /* ── Period label ─────────────────────────────────────────── */
  const periodLabel = (() => {
    if (!isLive) return "";
    if (match.sport === "football") {
      if (st.half === 1) return "1st Half";
      if (st.half === 2) return "2nd Half";
      if (st.half > 2) return `Extra Time ${st.half - 2}`;
      return "";
    }
    if (match.sport === "basketball") {
      if (st.quarter <= 4) return `Quarter ${st.quarter}`;
      return `Overtime ${st.quarter - 4}`;
    }
    if (match.sport === "volleyball") return `Set ${st.currentSet}`;
    if (match.sport === "padel") return `Set ${(st.padSets?.length ?? 0) + 1}`;
    return "";
  })();

  return (
    <div className="mx-auto max-w-3xl space-y-5">
      <Button variant="ghost" onClick={() => navigate(-1)}>
        <ArrowLeft className="mr-2 size-4" /> Back
      </Button>

      {/* ════════════════════════════════════════════════════════
          HEADER — teams, score, status
          ════════════════════════════════════════════════════════ */}
      <Card>
        <CardContent className="py-6">
          {/* Status row */}
          <div className="mb-4 flex items-center justify-center gap-3">
            {isLive && <LiveBadge />}
            {isLive && periodLabel && (
              <Badge variant="outline" className="font-mono">
                {periodLabel}
              </Badge>
            )}
            {isLive && (
              <Badge variant="secondary" className="gap-1 font-mono">
                <Clock className="size-3" /> {formatElapsed(elapsed)}
              </Badge>
            )}
            {isScheduled && <Badge variant="secondary">Scheduled</Badge>}
            {isCompleted && <Badge>Completed</Badge>}
          </div>

          {/* Teams + score */}
          <div className="flex items-center justify-center gap-6">
            <div className="flex flex-col items-center gap-2 text-center">
              <EntityAvatar
                name={homeName}
                imageUrl={match.homeTeam.image_url}
                size="lg"
              />
              <span className="max-w-28 truncate text-sm font-medium">
                {homeName}
              </span>
            </div>
            <div className="text-center">
              <p className="text-4xl font-black tabular-nums tracking-wider">
                {match.homeScore}{" "}
                <span className="text-muted-foreground">-</span>{" "}
                {match.awayScore}
              </p>
              {match.venue && (
                <p className="mt-1 text-xs text-muted-foreground">
                  {match.venue}
                </p>
              )}
            </div>
            <div className="flex flex-col items-center gap-2 text-center">
              <EntityAvatar
                name={awayName}
                imageUrl={match.awayTeam.image_url}
                size="lg"
              />
              <span className="max-w-28 truncate text-sm font-medium">
                {awayName}
              </span>
            </div>
          </div>

          {/* Sport-specific sub-scores */}
          {match.sport === "volleyball" && isLive && (
            <div className="mt-4 flex items-center justify-center gap-4 text-sm">
              <span>
                Sets: <strong>{st.homeSetsWon}</strong> —{" "}
                <strong>{st.awaySetsWon}</strong>
              </span>
              <Separator orientation="vertical" className="h-4" />
              <span>
                Current set: <strong>{st.homeSetScore}</strong> —{" "}
                <strong>{st.awaySetScore}</strong>
              </span>
              {st.setScores && st.setScores.length > 0 && (
                <>
                  <Separator orientation="vertical" className="h-4" />
                  <span className="text-muted-foreground">
                    {st.setScores.map((s) => `${s.home}–${s.away}`).join(", ")}
                  </span>
                </>
              )}
            </div>
          )}

          {match.sport === "basketball" && isLive && (
            <div className="mt-4 flex items-center justify-center gap-4 text-sm text-muted-foreground">
              <span>
                Fouls: {st.homeFouls} — {st.awayFouls}
              </span>
              <Separator orientation="vertical" className="h-4" />
              <span>
                Timeouts: {st.homeTimeouts} — {st.awayTimeouts}
              </span>
            </div>
          )}

          {match.sport === "padel" && isLive && (
            <div className="mt-4 flex flex-col items-center gap-1 text-sm">
              <span>
                Sets: <strong>{st.homePadSetsWon}</strong> —{" "}
                <strong>{st.awayPadSetsWon}</strong>
              </span>
              <span>
                Games: <strong>{st.homeGames}</strong> —{" "}
                <strong>{st.awayGames}</strong>
              </span>
              {!st.tiebreakActive ? (
                <span className="font-mono text-lg font-bold">
                  {st.homePointLabel} — {st.awayPointLabel}
                </span>
              ) : (
                <span className="font-mono text-lg font-bold">
                  TB: {st.homeTBPoints} — {st.awayTBPoints}
                </span>
              )}
              {st.padSets && st.padSets.length > 0 && (
                <span className="text-xs text-muted-foreground">
                  Past sets:{" "}
                  {st.padSets
                    .map(
                      (s) =>
                        `${s.homeGames}–${s.awayGames}${s.tiebreak ? "(TB)" : ""}`,
                    )
                    .join(", ")}
                </span>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* ════════════════════════════════════════════════════════
          MATCH CONTROLS
          ════════════════════════════════════════════════════════ */}
      {!isCompleted && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Timer className="size-4" /> Match Controls
            </CardTitle>
          </CardHeader>
          <CardContent className="flex flex-wrap gap-2">
            {isScheduled && (
              <Button onClick={handleStart} disabled={busy}>
                <Play className="mr-1 size-4" /> Start Match
              </Button>
            )}
            {isLive && st.clockRunning && (
              <Button variant="secondary" onClick={handlePause} disabled={busy}>
                <Pause className="mr-1 size-4" /> Pause
              </Button>
            )}
            {isLive && !st.clockRunning && (
              <Button onClick={handleResume} disabled={busy}>
                <Play className="mr-1 size-4" /> Resume
              </Button>
            )}
            {isLive && match.sport !== "padel" && (
              <>
                <Button
                  variant="outline"
                  onClick={handleEndPeriod}
                  disabled={busy}
                >
                  <SkipForward className="mr-1 size-4" /> End{" "}
                  {match.sport === "football"
                    ? "Half"
                    : match.sport === "basketball"
                      ? "Quarter"
                      : "Set"}
                </Button>
                <Button
                  variant="outline"
                  onClick={handleStartPeriod}
                  disabled={busy}
                >
                  <Play className="mr-1 size-4" /> Next{" "}
                  {match.sport === "football"
                    ? "Half"
                    : match.sport === "basketball"
                      ? "Quarter"
                      : "Set"}
                </Button>
              </>
            )}
            {isLive && (
              <>
                <Button
                  variant="ghost"
                  onClick={handleUndo}
                  disabled={busy || events.length === 0}
                >
                  <Undo2 className="mr-1 size-4" /> Undo
                </Button>
                <Button
                  variant="destructive"
                  onClick={handleEndMatch}
                  disabled={busy}
                >
                  End Match
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* ════════════════════════════════════════════════════════
          LOG EVENT
          ════════════════════════════════════════════════════════ */}
      {isLive && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <CircleDot className="size-4" /> Log Event
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Event type */}
            <div className="space-y-2">
              <Label>Event Type</Label>
              <Select
                value={selectedEventType}
                onValueChange={setSelectedEventType}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select event…" />
                </SelectTrigger>
                <SelectContent>
                  {eventConfig.map((e) => (
                    <SelectItem key={e.type} value={e.type}>
                      {e.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {selectedEventType && (
              <>
                {/* Team */}
                {currentEvent?.needsTeam && (
                  <div className="space-y-2">
                    <Label>Team</Label>
                    <Select
                      value={eventTeam}
                      onValueChange={(v) => {
                        setEventTeam(v as "home" | "away");
                        setEventPlayer("");
                      }}
                    >
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="home">🏠 {homeName}</SelectItem>
                        <SelectItem value="away">✈️ {awayName}</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {/* Player */}
                {currentEvent?.needsPlayer && (
                  <div className="space-y-2">
                    <Label>Player</Label>
                    {roster.length > 0 ? (
                      <Select
                        value={eventPlayer}
                        onValueChange={setEventPlayer}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="Select player…" />
                        </SelectTrigger>
                        <SelectContent>
                          {roster.map((p) => (
                            <SelectItem key={p.fullName} value={p.fullName}>
                              {p.fullName}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    ) : (
                      <Input
                        value={eventPlayer}
                        onChange={(e) => setEventPlayer(e.target.value)}
                        placeholder="Player name"
                      />
                    )}
                  </div>
                )}

                {/* Match minute (football) */}
                {match.sport === "football" && (
                  <div className="space-y-2">
                    <Label>Match Minute</Label>
                    <Input
                      type="number"
                      min={0}
                      value={eventMinute}
                      onChange={(e) =>
                        setEventMinute(
                          e.target.value === "" ? "" : Number(e.target.value),
                        )
                      }
                      placeholder="e.g. 45"
                      className="w-24"
                    />
                  </div>
                )}

                {/* Extra description */}
                <div className="space-y-2">
                  <Label>Notes (optional)</Label>
                  <Input
                    value={eventDescription}
                    onChange={(e) => setEventDescription(e.target.value)}
                    placeholder="e.g. Header from corner"
                  />
                </div>

                <Button
                  onClick={handleLogEvent}
                  disabled={busy || !selectedEventType}
                  className="w-full"
                >
                  Log Event
                </Button>
              </>
            )}
          </CardContent>
        </Card>
      )}

      {/* ════════════════════════════════════════════════════════
          EVENT LOG
          ════════════════════════════════════════════════════════ */}
      {events.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-base">
              <Trophy className="size-4" /> Event Log ({events.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="max-h-80 space-y-1 overflow-y-auto">
              {[...events].reverse().map((ev: MatchEvent) => {
                const isHome = ev.team === match.homeTeam._id;
                const teamLabel = ev.team ? (isHome ? homeName : awayName) : "";
                return (
                  <div
                    key={ev._id}
                    className="flex items-start gap-3 rounded-md border-b border-border/30 px-2 py-2 text-sm last:border-0"
                  >
                    {/* Time column */}
                    <div className="w-14 shrink-0 text-right text-xs text-muted-foreground">
                      {ev.matchMinute !== undefined &&
                      ev.matchMinute !== null ? (
                        <span>{ev.matchMinute}&apos;</span>
                      ) : ev.period ? (
                        <span>{ev.period}</span>
                      ) : (
                        <span>
                          {new Date(ev.timestamp).toLocaleTimeString([], {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </span>
                      )}
                    </div>

                    {/* Event info */}
                    <div className="min-w-0 flex-1">
                      <span className="font-medium">
                        {ev.description || ev.type.replace(/_/g, " ")}
                      </span>
                      {ev.playerName && (
                        <span className="ml-1">— {ev.playerName}</span>
                      )}
                      {teamLabel && (
                        <Badge variant="outline" className="ml-2 text-[10px]">
                          {teamLabel}
                        </Badge>
                      )}
                    </div>

                    {/* Score snapshot */}
                    {ev.scoreAfter && (
                      <div className="shrink-0 font-mono text-xs font-bold">
                        {ev.scoreAfter.home} - {ev.scoreAfter.away}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Empty state for completed */}
      {isCompleted && (
        <Card>
          <CardContent className="py-8 text-center">
            <AlertCircle className="mx-auto mb-2 size-8 text-muted-foreground" />
            <p className="font-medium">This match has ended.</p>
            <p className="text-sm text-muted-foreground">
              Final score: {match.homeScore} — {match.awayScore}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
