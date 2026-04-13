import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { FileText, Download } from "lucide-react";
import { useFetch } from "@/hooks/useFetch";
import { searchTournaments, getTournamentReport } from "@/api/tournamentApi";
import { SPORT_LABELS } from "@/lib/constants";

export function Reports() {
  const { data: tournamentData } = useFetch(() => searchTournaments({}), []);
  const tournaments = tournamentData?.tournaments ?? [];

  const [selected, setSelected] = useState("");
  const [report, setReport] = useState<Record<string, unknown> | null>(null);
  const [loading, setLoading] = useState(false);

  const handleGenerate = async () => {
    if (!selected) return;
    setLoading(true);
    try {
      const res = await getTournamentReport(selected);
      setReport(res.data as Record<string, unknown>);
    } catch {
      setReport(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Reports</h1>
        <p className="text-sm text-muted-foreground">
          Generate tournament reports and statistics
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-base">Tournament Report</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-end gap-3">
            <div className="flex-1 space-y-2">
              <Label>Select Tournament</Label>
              <Select value={selected} onValueChange={setSelected}>
                <SelectTrigger>
                  <SelectValue placeholder="Choose a tournament" />
                </SelectTrigger>
                <SelectContent>
                  {tournaments.map((t) => (
                    <SelectItem key={t._id} value={t._id}>
                      {SPORT_LABELS[t.sport] ?? t.sport} — {t.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button onClick={handleGenerate} disabled={!selected || loading}>
              <FileText className="mr-2 size-4" />
              {loading ? "Generating…" : "Generate"}
            </Button>
          </div>

          {report && (
            <div className="space-y-4">
              <pre className="max-h-96 overflow-auto rounded-lg bg-muted p-4 text-xs">
                {JSON.stringify(report, null, 2)}
              </pre>
              <Button
                variant="outline"
                size="sm"
                onClick={() => {
                  const blob = new Blob([JSON.stringify(report, null, 2)], {
                    type: "application/json",
                  });
                  const url = URL.createObjectURL(blob);
                  const a = document.createElement("a");
                  a.href = url;
                  a.download = "tournament-report.json";
                  a.click();
                  URL.revokeObjectURL(url);
                }}
              >
                <Download className="mr-2 size-4" /> Download JSON
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
