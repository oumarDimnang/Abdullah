import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { EntityAvatar } from "@/components/ui/entity-avatar";
import type { Standing } from "@/types/tournament";

interface StandingsTableProps {
  standings: Standing[];
}

export function StandingsTable({ standings }: StandingsTableProps) {
  if (standings.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">
        No standings data yet.
      </p>
    );
  }

  return (
    <div className="overflow-x-auto rounded-lg border border-border/50">
      <Table>
        <TableHeader>
          <TableRow className="bg-muted/30">
            <TableHead className="w-10 text-center">#</TableHead>
            <TableHead>Team</TableHead>
            <TableHead className="text-center">P</TableHead>
            <TableHead className="text-center">W</TableHead>
            <TableHead className="text-center">D</TableHead>
            <TableHead className="text-center">L</TableHead>
            <TableHead className="text-center">GF</TableHead>
            <TableHead className="text-center">GA</TableHead>
            <TableHead className="text-center">GD</TableHead>
            <TableHead className="text-center font-bold">Pts</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {standings.map((row, idx) => (
            <TableRow key={row.teamId} className="hover:bg-muted/30">
              <TableCell className="text-center text-sm font-medium text-muted-foreground">
                {idx + 1}
              </TableCell>
              <TableCell className="font-medium">
                <div className="flex items-center gap-2">
                  <EntityAvatar
                    name={row.teamName}
                    imageUrl={row.teamImageUrl}
                    size="xs"
                  />
                  {row.teamName}
                </div>
              </TableCell>
              <TableCell className="text-center text-sm">
                {row.played}
              </TableCell>
              <TableCell className="text-center text-sm">{row.won}</TableCell>
              <TableCell className="text-center text-sm">{row.drawn}</TableCell>
              <TableCell className="text-center text-sm">{row.lost}</TableCell>
              <TableCell className="text-center text-sm">
                {row.scoreFor}
              </TableCell>
              <TableCell className="text-center text-sm">
                {row.scoreAgainst}
              </TableCell>
              <TableCell className="text-center text-sm">
                {row.scoreDifference}
              </TableCell>
              <TableCell className="text-center text-sm font-bold">
                {row.points}
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  );
}
