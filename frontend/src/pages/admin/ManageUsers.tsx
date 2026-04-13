import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users as UsersIcon } from "lucide-react";

/**
 * Placeholder – a full user-management page would need
 * a backend admin endpoint to list / edit users.
 * For now we show a coming-soon notice.
 */
export function ManageUsers() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Manage Users</h1>
        <p className="text-sm text-muted-foreground">
          View and manage registered users
        </p>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base">
            <UsersIcon className="size-5" /> User Management
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">
            This page requires a dedicated admin endpoint to list all users.
            Once the <Badge variant="secondary">GET /api/admin/users</Badge>{" "}
            endpoint is added to the backend, the full CRUD table will appear
            here.
          </p>
          <div className="rounded-lg border border-dashed p-8 text-center text-muted-foreground">
            <UsersIcon className="mx-auto size-10 opacity-30" />
            <p className="mt-2 text-sm">Coming soon</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
