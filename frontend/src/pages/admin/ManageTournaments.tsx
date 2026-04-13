import { useState, type FormEvent } from "react";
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
import { Textarea } from "@/components/ui/textarea";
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
import { Plus, Trash2, Pencil } from "lucide-react";
import { DatePicker } from "@/components/ui/date-picker";
import { ImageUpload } from "@/components/ui/image-upload";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import { useFetch } from "@/hooks/useFetch";
import {
  searchTournaments,
  createTournament,
  updateTournament,
  deleteTournament,
} from "@/api/tournamentApi";
import {
  SPORTS,
  SPORT_LABELS,
  SPORT_ICONS,
  TOURNAMENT_STATUS_LABELS,
} from "@/lib/constants";
import type { Tournament } from "@/types/tournament";

const STATUS_OPTIONS = [
  "upcoming",
  "ongoing",
  "completed",
  "cancelled",
] as const;

export function ManageTournaments() {
  const { data, loading, refetch } = useFetch(() => searchTournaments({}), []);
  const tournaments = data?.tournaments ?? [];

  /* form state */
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Tournament | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [sport, setSport] = useState("");
  const [location, setLocation] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [status, setStatus] = useState("upcoming");
  const [maxTeams, setMaxTeams] = useState(8);
  const [imageFile, setImageFile] = useState<File | null>(null);

  const resetForm = () => {
    setName("");
    setDescription("");
    setSport("");
    setLocation("");
    setStartDate("");
    setEndDate("");
    setStatus("upcoming");
    setMaxTeams(8);
    setEditing(null);
    setImageFile(null);
  };

  const openEdit = (t: Tournament) => {
    setEditing(t);
    setName(t.name);
    setDescription(t.description ?? "");
    setSport(t.sport);
    setLocation(t.location ?? "");
    setStartDate(t.startDate?.slice(0, 10) ?? "");
    setEndDate(t.endDate?.slice(0, 10) ?? "");
    setStatus(t.status);
    setMaxTeams(t.maxTeams);
    setImageFile(null);
    setOpen(true);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    const fd = new FormData();
    fd.append("name", name);
    fd.append("description", description);
    fd.append("sport", sport);
    fd.append("location", location);
    fd.append("startDate", startDate);
    fd.append("endDate", endDate);
    fd.append("status", status);
    fd.append("maxTeams", String(maxTeams));
    if (imageFile) fd.append("image", imageFile);

    if (editing) {
      await updateTournament(editing._id, fd);
    } else {
      await createTournament(fd);
    }
    setOpen(false);
    resetForm();
    refetch();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this tournament and all related data?")) return;
    await deleteTournament(id);
    refetch();
  };

  const statusColor = (s: string) => {
    switch (s) {
      case "ongoing":
        return "bg-live/10 text-live";
      case "completed":
        return "bg-primary/10 text-primary";
      case "cancelled":
        return "bg-destructive/10 text-destructive";
      default:
        return "bg-warning/10 text-warning";
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold tracking-tight">Tournaments</h1>
          <p className="text-sm text-muted-foreground">
            Create and manage competitions
          </p>
        </div>
        <Dialog
          open={open}
          onOpenChange={(v) => {
            setOpen(v);
            if (!v) resetForm();
          }}
        >
          <DialogTrigger asChild>
            <Button>
              <Plus className="mr-2 size-4" /> New Tournament
            </Button>
          </DialogTrigger>
          <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
            <DialogHeader>
              <DialogTitle>
                {editing ? "Edit Tournament" : "Create Tournament"}
              </DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSubmit} className="space-y-4 pt-2">
              <div className="space-y-2">
                <Label>Image / Logo</Label>
                <ImageUpload
                  currentUrl={editing?.image_url}
                  onFileChange={setImageFile}
                />
              </div>
              <div className="space-y-2">
                <Label>Name</Label>
                <Input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label>Description</Label>
                <Textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  rows={3}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Sport</Label>
                  <Select value={sport} onValueChange={setSport}>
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
                  <Label>Status</Label>
                  <Select value={status} onValueChange={setStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {STATUS_OPTIONS.map((s) => (
                        <SelectItem key={s} value={s}>
                          {TOURNAMENT_STATUS_LABELS[s]}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <div className="space-y-2">
                <Label>Location</Label>
                <Input
                  value={location}
                  onChange={(e) => setLocation(e.target.value)}
                />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-2">
                  <Label>Start Date</Label>
                  <DatePicker
                    value={startDate}
                    onChange={setStartDate}
                    placeholder="Start date"
                  />
                </div>
                <div className="space-y-2">
                  <Label>End Date</Label>
                  <DatePicker
                    value={endDate}
                    onChange={setEndDate}
                    placeholder="End date"
                  />
                </div>
              </div>
              <div className="space-y-2">
                <Label>Max Teams</Label>
                <Input
                  type="number"
                  min={2}
                  value={maxTeams}
                  onChange={(e) => setMaxTeams(Number(e.target.value))}
                />
              </div>
              <Button type="submit" className="w-full">
                {editing ? "Save Changes" : "Create Tournament"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {loading && <p className="text-muted-foreground">Loading…</p>}

      <div className="grid gap-4 md:grid-cols-2">
        {tournaments.map((t) => (
          <Card key={t._id}>
            <CardHeader className="flex-row items-start justify-between pb-2">
              <div className="flex items-start gap-3">
                <EntityAvatar name={t.name} imageUrl={t.image_url} size="sm" />
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span>{SPORT_ICONS[t.sport]}</span>
                    <CardTitle className="text-base">{t.name}</CardTitle>
                  </div>
                  {t.location && (
                    <CardDescription>{t.location}</CardDescription>
                  )}
                </div>
              </div>
              <Badge className={statusColor(t.status)}>
                {TOURNAMENT_STATUS_LABELS[t.status]}
              </Badge>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex gap-3 text-xs text-muted-foreground">
                <span>
                  {new Date(t.startDate).toLocaleDateString()} –{" "}
                  {new Date(t.endDate).toLocaleDateString()}
                </span>
                <span>Max {t.maxTeams} teams</span>
              </div>
              <div className="flex gap-2">
                <Button size="sm" variant="outline" onClick={() => openEdit(t)}>
                  <Pencil className="mr-1 size-3" /> Edit
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  className="text-destructive"
                  onClick={() => handleDelete(t._id)}
                >
                  <Trash2 className="mr-1 size-3" /> Delete
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {!loading && tournaments.length === 0 && (
        <p className="text-center text-muted-foreground">
          No tournaments yet. Create your first one.
        </p>
      )}
    </div>
  );
}
