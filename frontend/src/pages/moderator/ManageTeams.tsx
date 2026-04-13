import { useCallback, useEffect, useState, type FormEvent } from "react";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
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
import { Badge } from "@/components/ui/badge";
import { Plus, Trash2, UserPlus, X } from "lucide-react";
import { ImageUpload } from "@/components/ui/image-upload";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { useFetch } from "@/hooks/useFetch";
import { searchTournaments, getTournamentTeams } from "@/api/tournamentApi";
import {
  getAllTeams,
  createTeam,
  assignTeam,
  deleteTeam,
  addPlayer,
  removePlayer,
} from "@/api/moderatorApi";
import { SPORT_LABELS } from "@/lib/constants";
import type { Team } from "@/types/team";
import type { Tournament } from "@/types/tournament";

/* ------------------------------------------------------------------ */
/*  Component                                                         */
/* ------------------------------------------------------------------ */

export function ManageTeams() {
  const { data: tournamentData } = useFetch(() => searchTournaments({}), []);
  const tournaments = tournamentData?.tournaments ?? [];

  /* Currently selected tournament to view teams */
  const [selectedTournament, setSelectedTournament] = useState("");
  const [teams, setTeams] = useState<Team[]>([]);
  const [loadingTeams, setLoadingTeams] = useState(false);

  /* all teams the moderator has ever created, for the "Add Existing" tab */
  const [allMyTeams, setAllMyTeams] = useState<Team[]>([]);

  /* dialog open state */
  const [open, setOpen] = useState(false);

  /* ── "Create New" tab state ────────────────────────────────────── */
  const [name, setName] = useState("");
  const [coach, setCoach] = useState("");
  const [formTournament, setFormTournament] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  /* inline roster builder */
  const [newPlayers, setNewPlayers] = useState<
    { fullName: string; email: string }[]
  >([]);
  const [newPlayerName, setNewPlayerName] = useState("");
  const [newPlayerEmail, setNewPlayerEmail] = useState("");

  /* ── "Add Existing" tab state ──────────────────────────────────── */
  const [existingTeamSearch, setExistingTeamSearch] = useState("");
  const [selectedExistingTeam, setSelectedExistingTeam] = useState<Team | null>(
    null,
  );
  const [assignTournament, setAssignTournament] = useState("");

  /* player form (for teams already created) */
  const [playerDialog, setPlayerDialog] = useState<string | null>(null);
  const [playerName, setPlayerName] = useState("");
  const [playerEmail, setPlayerEmail] = useState("");

  /* ── data fetchers ─────────────────────────────────────────────── */
  const fetchTeams = useCallback(async () => {
    if (!selectedTournament) {
      setTeams([]);
      return;
    }
    setLoadingTeams(true);
    try {
      const res = await getTournamentTeams(selectedTournament);
      setTeams(res.data.teams ?? []);
    } catch {
      setTeams([]);
    } finally {
      setLoadingTeams(false);
    }
  }, [selectedTournament]);

  const fetchAllMyTeams = useCallback(async () => {
    try {
      const res = await getAllTeams();
      setAllMyTeams(res.data.teams ?? []);
    } catch {
      setAllMyTeams([]);
    }
  }, []);

  useEffect(() => {
    fetchTeams();
  }, [fetchTeams]);

  /* load all-my-teams when dialog opens */
  useEffect(() => {
    if (open) fetchAllMyTeams();
  }, [open, fetchAllMyTeams]);

  /* ── helpers: inline roster builder ───────────────────────────── */
  const addNewPlayer = () => {
    if (!newPlayerName.trim()) return;
    setNewPlayers((prev) => [
      ...prev,
      { fullName: newPlayerName.trim(), email: newPlayerEmail.trim() },
    ]);
    setNewPlayerName("");
    setNewPlayerEmail("");
  };

  const removeNewPlayer = (idx: number) => {
    setNewPlayers((prev) => prev.filter((_, i) => i !== idx));
  };

  const resetCreateForm = () => {
    setName("");
    setCoach("");
    setFormTournament("");
    setImageFile(null);
    setNewPlayers([]);
    setNewPlayerName("");
    setNewPlayerEmail("");
  };

  const resetAssignForm = () => {
    setSelectedExistingTeam(null);
    setAssignTournament("");
    setExistingTeamSearch("");
  };

  /* ── handlers ──────────────────────────────────────────────────── */
  const handleCreate = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", name);
    fd.append("coachName", coach);
    fd.append("tournament", formTournament);
    if (newPlayers.length > 0) {
      fd.append("roster", JSON.stringify(newPlayers));
    }
    if (imageFile) fd.append("image", imageFile);
    await createTeam(fd);
    resetCreateForm();
    setOpen(false);
    fetchTeams();
    fetchAllMyTeams();
  };

  const handleAssign = async (e: FormEvent) => {
    e.preventDefault();
    if (!selectedExistingTeam || !assignTournament) return;
    await assignTeam(selectedExistingTeam._id, assignTournament);
    resetAssignForm();
    setOpen(false);
    fetchTeams();
  };

  const handleDelete = useCallback(
    async (id: string) => {
      if (!confirm("Delete this team?")) return;
      await deleteTeam(id);
      fetchTeams();
    },
    [fetchTeams],
  );

  const handleAddPlayer = async (teamId: string) => {
    if (!playerName) return;
    await addPlayer(teamId, {
      fullName: playerName,
      email: playerEmail || undefined,
    });
    setPlayerName("");
    setPlayerEmail("");
    setPlayerDialog(null);
    fetchTeams();
  };

  const handleRemovePlayer = async (teamId: string, idx: number) => {
    await removePlayer(teamId, idx);
    fetchTeams();
  };

  /* ── filtered list for "Add Existing" search ───────────────────── */
  const filteredExisting = allMyTeams.filter((t) =>
    t.name.toLowerCase().includes(existingTeamSearch.toLowerCase()),
  );

  /* ── tournaments that the selected existing team is NOT already in */
  const availableTournaments = tournaments.filter(
    (t: Tournament) =>
      !selectedExistingTeam || t._id !== selectedExistingTeam.tournament,
  );

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Manage Teams</h1>
          <p className="text-sm text-muted-foreground">
            Create teams, manage rosters
          </p>
        </div>

        {/* ── Main dialog ──────────────────────────────────────────── */}
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) {
              resetCreateForm();
              resetAssignForm();
            }
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 size-4" /> New Team
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>Add Team</DialogTitle>
            </DialogHeader>

            <Tabs defaultValue="create" className="pt-2">
              <TabsList className="w-full">
                <TabsTrigger value="create" className="flex-1">
                  Create New
                </TabsTrigger>
                <TabsTrigger value="existing" className="flex-1">
                  Add Existing
                </TabsTrigger>
              </TabsList>

              {/* ─── Tab 1: Create New ─────────────────────────────── */}
              <TabsContent value="create">
                <form onSubmit={handleCreate} className="space-y-4 pt-3">
                  <div className="space-y-2">
                    <Label>Team Logo</Label>
                    <ImageUpload onFileChange={setImageFile} />
                  </div>
                  <div className="space-y-2">
                    <Label>Team Name *</Label>
                    <Input
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Coach</Label>
                    <Input
                      value={coach}
                      onChange={(e) => setCoach(e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Tournament *</Label>
                    <Select
                      value={formTournament}
                      onValueChange={setFormTournament}
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select tournament" />
                      </SelectTrigger>
                      <SelectContent>
                        {tournaments.map((t: Tournament) => (
                          <SelectItem key={t._id} value={t._id}>
                            {SPORT_LABELS[t.sport] ?? t.sport} — {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* ── Inline roster builder ───────────────────────── */}
                  <div className="space-y-2">
                    <Label>Players (optional — add now or later)</Label>
                    {newPlayers.length > 0 && (
                      <ul className="mb-2 space-y-1 rounded-md border p-2">
                        {newPlayers.map((p, i) => (
                          <li
                            key={i}
                            className="flex items-center justify-between text-sm"
                          >
                            <span>
                              {i + 1}. {p.fullName}
                              {p.email && (
                                <span className="ml-1 text-xs text-muted-foreground">
                                  ({p.email})
                                </span>
                              )}
                            </span>
                            <Button
                              type="button"
                              size="icon"
                              variant="ghost"
                              className="size-6 text-destructive"
                              onClick={() => removeNewPlayer(i)}
                            >
                              <X className="size-3" />
                            </Button>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div className="flex gap-2">
                      <Input
                        placeholder="Player name"
                        value={newPlayerName}
                        onChange={(e) => setNewPlayerName(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addNewPlayer();
                          }
                        }}
                      />
                      <Input
                        placeholder="Email (opt)"
                        value={newPlayerEmail}
                        onChange={(e) => setNewPlayerEmail(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addNewPlayer();
                          }
                        }}
                      />
                      <Button
                        type="button"
                        size="icon"
                        variant="outline"
                        onClick={addNewPlayer}
                      >
                        <Plus className="size-4" />
                      </Button>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      Press Enter or + to add each player.
                    </p>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!name || !formTournament}
                  >
                    Create Team
                    {newPlayers.length > 0 &&
                      ` with ${newPlayers.length} player${newPlayers.length > 1 ? "s" : ""}`}
                  </Button>
                </form>
              </TabsContent>

              {/* ─── Tab 2: Add Existing ───────────────────────────── */}
              <TabsContent value="existing">
                <form onSubmit={handleAssign} className="space-y-4 pt-3">
                  <div className="space-y-2">
                    <Label>Search your teams</Label>
                    <Input
                      placeholder="Type team name…"
                      value={existingTeamSearch}
                      onChange={(e) => setExistingTeamSearch(e.target.value)}
                    />
                  </div>

                  {/* Team list */}
                  <div className="max-h-52 space-y-1 overflow-y-auto rounded-md border p-1">
                    {filteredExisting.length === 0 && (
                      <p className="py-6 text-center text-sm text-muted-foreground">
                        {allMyTeams.length === 0
                          ? "You haven't created any teams yet."
                          : "No teams match your search."}
                      </p>
                    )}
                    {filteredExisting.map((t) => {
                      const tournamentName =
                        typeof t.tournament === "object" &&
                        t.tournament !== null &&
                        "name" in (t.tournament as object)
                          ? (t.tournament as unknown as { name: string }).name
                          : "";
                      const isSelected = selectedExistingTeam?._id === t._id;
                      return (
                        <button
                          key={t._id}
                          type="button"
                          onClick={() =>
                            setSelectedExistingTeam(isSelected ? null : t)
                          }
                          className={`flex w-full items-center gap-3 rounded-md px-3 py-2 text-left text-sm transition-colors hover:bg-muted ${
                            isSelected
                              ? "bg-primary/10 ring-1 ring-primary"
                              : ""
                          }`}
                        >
                          <EntityAvatar
                            name={t.name}
                            imageUrl={t.image_url}
                            size="sm"
                          />
                          <div className="min-w-0 flex-1">
                            <p className="truncate font-medium">{t.name}</p>
                            {tournamentName && (
                              <p className="truncate text-xs text-muted-foreground">
                                Currently in: {tournamentName}
                              </p>
                            )}
                            {t.coachName && (
                              <p className="truncate text-xs text-muted-foreground">
                                Coach: {t.coachName}
                              </p>
                            )}
                          </div>
                          <Badge variant="secondary" className="shrink-0">
                            {t.roster?.length ?? 0}p
                          </Badge>
                        </button>
                      );
                    })}
                  </div>

                  {/* Preview selected */}
                  {selectedExistingTeam && (
                    <div className="rounded-md bg-muted/40 p-3 text-sm">
                      <p className="font-medium">{selectedExistingTeam.name}</p>
                      <p className="text-muted-foreground">
                        {selectedExistingTeam.roster?.length ?? 0} players ·{" "}
                        {selectedExistingTeam.coachName
                          ? `Coach: ${selectedExistingTeam.coachName}`
                          : "No coach"}
                      </p>
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label>Add to Tournament *</Label>
                    <Select
                      value={assignTournament}
                      onValueChange={setAssignTournament}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select tournament" />
                      </SelectTrigger>
                      <SelectContent>
                        {availableTournaments.map((t: Tournament) => (
                          <SelectItem key={t._id} value={t._id}>
                            {SPORT_LABELS[t.sport] ?? t.sport} — {t.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <Button
                    type="submit"
                    className="w-full"
                    disabled={!selectedExistingTeam || !assignTournament}
                  >
                    Add to Tournament
                  </Button>
                </form>
              </TabsContent>
            </Tabs>
          </DialogContent>
        </Dialog>
      </div>

      {/* Tournament selector */}
      <div className="space-y-2">
        <Label>View teams for tournament</Label>
        <Select
          value={selectedTournament}
          onValueChange={setSelectedTournament}
        >
          <SelectTrigger className="max-w-sm">
            <SelectValue placeholder="Select tournament" />
          </SelectTrigger>
          <SelectContent>
            {tournaments.map((t: Tournament) => (
              <SelectItem key={t._id} value={t._id}>
                {SPORT_LABELS[t.sport] ?? t.sport} — {t.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loadingTeams && <p className="text-muted-foreground">Loading…</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {teams.map((team) => (
          <Card key={team._id}>
            <CardHeader className="flex-row items-start justify-between pb-2">
              <div className="flex items-start gap-3">
                <EntityAvatar
                  name={team.name}
                  imageUrl={team.image_url}
                  size="sm"
                />
                <div>
                  <CardTitle className="text-base">{team.name}</CardTitle>
                  {team.coachName && (
                    <CardDescription>Coach: {team.coachName}</CardDescription>
                  )}
                </div>
              </div>
              <Button
                size="icon"
                variant="ghost"
                className="text-destructive hover:text-destructive"
                onClick={() => handleDelete(team._id)}
              >
                <Trash2 className="size-4" />
              </Button>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex items-center gap-2">
                <Badge variant="secondary">
                  {team.roster?.length ?? 0} players
                </Badge>
                {/* Add player trigger */}
                <Dialog
                  open={playerDialog === team._id}
                  onOpenChange={(v) => setPlayerDialog(v ? team._id : null)}
                >
                  <DialogTrigger asChild>
                    <Button size="sm" variant="outline">
                      <UserPlus className="mr-1 size-3" /> Add
                    </Button>
                  </DialogTrigger>
                  <DialogContent>
                    <DialogHeader>
                      <DialogTitle>Add Player to {team.name}</DialogTitle>
                    </DialogHeader>
                    <div className="space-y-3 pt-2">
                      <div className="space-y-2">
                        <Label>Full Name</Label>
                        <Input
                          value={playerName}
                          onChange={(e) => setPlayerName(e.target.value)}
                          required
                        />
                      </div>
                      <div className="space-y-2">
                        <Label>Email (optional)</Label>
                        <Input
                          type="email"
                          value={playerEmail}
                          onChange={(e) => setPlayerEmail(e.target.value)}
                        />
                      </div>
                      <Button
                        className="w-full"
                        onClick={() => handleAddPlayer(team._id)}
                      >
                        Add Player
                      </Button>
                    </div>
                  </DialogContent>
                </Dialog>
              </div>

              {/* Roster */}
              {team.roster && team.roster.length > 0 && (
                <ul className="space-y-1">
                  {team.roster.map((p, idx) => (
                    <li
                      key={idx}
                      className="flex items-center justify-between rounded px-2 py-1 text-sm hover:bg-muted"
                    >
                      <span>
                        {idx + 1}. {p.fullName}
                        {p.email && (
                          <span className="ml-1 text-xs text-muted-foreground">
                            ({p.email})
                          </span>
                        )}
                      </span>
                      <Button
                        size="icon"
                        variant="ghost"
                        className="size-6 text-destructive"
                        onClick={() => handleRemovePlayer(team._id, idx)}
                      >
                        <Trash2 className="size-3" />
                      </Button>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        ))}
      </div>

      {!loadingTeams && selectedTournament && teams.length === 0 && (
        <p className="text-center text-muted-foreground">
          No teams in this tournament yet. Create your first team.
        </p>
      )}

      {!selectedTournament && (
        <p className="text-center text-muted-foreground">
          Select a tournament to view its teams.
        </p>
      )}
    </div>
  );
}
