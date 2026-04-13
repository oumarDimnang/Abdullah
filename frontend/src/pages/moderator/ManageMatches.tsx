import { useCallback, useEffect, useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Plus, Radio } from "lucide-react";
import { DateTimePicker } from "@/components/ui/date-picker";
import { useFetch } from "@/hooks/useFetch";
import { getMatchResults, createFixture } from "@/api/matchApi";
import { searchTournaments, getTournamentTeams } from "@/api/tournamentApi";
import {
  SPORTS,
  SPORT_LABELS,
  MATCH_STATUS_LABELS,
  ROUTES,
} from "@/lib/constants";
import type { Match } from "@/types/match";
import type { Team } from "@/types/team";

export function ManageMatches() {
  const {
    data: matchData,
    loading,
    refetch,
  } = useFetch(() => getMatchResults({ limit: 50 }), []);
  const { data: tournamentData } = useFetch(() => searchTournaments({}), []);

  const allMatches = matchData?.matches ?? [];
  const tournaments = tournamentData?.tournaments ?? [];

  /* new fixture form */
  const [open, setOpen] = useState(false);
  const [sport, setSport] = useState("");
  const [formTournament, setFormTournament] = useState("");
  const [homeTeam, setHomeTeam] = useState("");
  const [awayTeam, setAwayTeam] = useState("");
  const [matchDate, setMatchDate] = useState("");
  const [venue, setVenue] = useState("");

  /* teams for selected tournament */
  const [teamsForTournament, setTeamsForTournament] = useState<Team[]>([]);

  useEffect(() => {
    if (!formTournament) {
      setTeamsForTournament([]);
      return;
    }
    getTournamentTeams(formTournament)
      .then((res) => setTeamsForTournament(res.data.teams ?? []))
      .catch(() => setTeamsForTournament([]));
  }, [formTournament]);

  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    await createFixture({
      tournament: formTournament,
      homeTeam,
      awayTeam,
      scheduledAt: matchDate,
      venue,
    });
    setOpen(false);
    setSport("");
    setFormTournament("");
    setHomeTeam("");
    setAwayTeam("");
    setMatchDate("");
    setVenue("");
    refetch();
  };

  const liveMatches = allMatches.filter((m) => m.status === "in_progress");
  const upcomingMatches = allMatches.filter((m) => m.status === "scheduled");
  const completedMatches = allMatches.filter((m) => m.status === "completed");

  const filteredTournaments = tournaments.filter(
    (t) => !sport || t.sport === sport,
  );

  const renderMatch = useCallback(
    (m: Match) => (
      <div
        key={m._id}
        className="flex items-center justify-between rounded-lg border p-3"
      >
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-sm">
            <span className="font-medium">{m.homeTeam?.name ?? "TBD"}</span>
            <span className="text-muted-foreground">vs</span>
            <span className="font-medium">{m.awayTeam?.name ?? "TBD"}</span>
          </div>
          <p className="text-xs text-muted-foreground">
            {m.venue ?? "—"} ·{" "}
            {m.scheduledAt
              ? new Date(m.scheduledAt).toLocaleDateString()
              : "No date"}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Badge variant={m.status === "in_progress" ? "default" : "secondary"}>
            {MATCH_STATUS_LABELS[m.status] ?? m.status}
          </Badge>
          {m.status === "in_progress" && (
            <Button size="sm" variant="outline" asChild>
              <Link to={`${ROUTES.MODERATOR_MATCHES}/${m._id}/live`}>
                <Radio className="mr-1 size-3" /> Live
              </Link>
            </Button>
          )}
        </div>
      </div>
    ),
    [],
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Matches</h1>
          <p className="text-sm text-muted-foreground">
            Create fixtures, update live scores
          </p>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 size-4" /> New Fixture
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Create Fixture</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleCreate} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Sport</Label>
                <Select
                  value={sport}
                  onValueChange={(v) => {
                    setSport(v);
                    setFormTournament("");
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select sport" />
                  </SelectTrigger>
                  <SelectContent>
                    {SPORTS.map((s) => (
                      <SelectItem key={s} value={s}>
                        {SPORT_LABELS[s]}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>Tournament</Label>
                <Select
                  value={formTournament}
                  onValueChange={setFormTournament}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select tournament" />
                  </SelectTrigger>
                  <SelectContent>
                    {filteredTournaments.map((t) => (
                      <SelectItem key={t._id} value={t._id}>
                        {t.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Home Team</Label>
                  <Select value={homeTeam} onValueChange={setHomeTeam}>
                    <SelectTrigger>
                      <SelectValue placeholder="Home" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamsForTournament.map((t) => (
                        <SelectItem key={t._id} value={t._id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label>Away Team</Label>
                  <Select value={awayTeam} onValueChange={setAwayTeam}>
                    <SelectTrigger>
                      <SelectValue placeholder="Away" />
                    </SelectTrigger>
                    <SelectContent>
                      {teamsForTournament.map((t) => (
                        <SelectItem key={t._id} value={t._id}>
                          {t.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Date &amp; Time</Label>
                  <DateTimePicker
                    value={matchDate}
                    onChange={setMatchDate}
                    placeholder="Pick date & time"
                  />
                </div>
                <div className="space-y-2">
                  <Label>Venue</Label>
                  <Input
                    value={venue}
                    onChange={(e) => setVenue(e.target.value)}
                  />
                </div>
              </div>
              <Button type="submit" className="w-full">
                Create Fixture
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading && <p className="text-muted-foreground">Loading…</p>}

      <Tabs defaultValue="live">
        <TabsList>
          <TabsTrigger value="live" className="gap-1">
            Live
            <Badge variant="secondary" className="ml-1 h-5 px-1.5 text-xs">
              {liveMatches.length}
            </Badge>
          </TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
          <TabsTrigger value="completed">Completed</TabsTrigger>
        </TabsList>

        <TabsContent value="live" className="mt-4 space-y-3">
          {liveMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">No live matches.</p>
          ) : (
            liveMatches.map(renderMatch)
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="mt-4 space-y-3">
          {upcomingMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No upcoming matches.
            </p>
          ) : (
            upcomingMatches.map(renderMatch)
          )}
        </TabsContent>

        <TabsContent value="completed" className="mt-4 space-y-3">
          {completedMatches.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No completed matches.
            </p>
          ) : (
            completedMatches.map(renderMatch)
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
