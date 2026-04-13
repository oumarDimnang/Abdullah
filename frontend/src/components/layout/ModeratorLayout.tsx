import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Users,
  CalendarDays,
  Radio,
  ChevronLeft,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const links = [
  { to: ROUTES.MODERATOR_DASHBOARD, label: "Dashboard", icon: LayoutDashboard },
  { to: ROUTES.MODERATOR_TEAMS, label: "Teams", icon: Users },
  { to: ROUTES.MODERATOR_MATCHES, label: "Matches", icon: CalendarDays },
];

export function ModeratorLayout() {
  const location = useLocation();

  return (
    <div className="flex min-h-screen flex-col md:flex-row">
      {/* Sidebar */}
      <aside className="w-full border-b border-border/50 bg-card md:w-60 md:border-b-0 md:border-r">
        <div className="flex items-center gap-2 border-b border-border/50 p-4">
          <Link to={ROUTES.HOME}>
            <Button variant="ghost" size="icon-sm">
              <ChevronLeft className="size-4" />
            </Button>
          </Link>
          <div className="flex items-center gap-2">
            <Radio className="size-4 text-primary" />
            <span className="font-semibold">Moderator Panel</span>
          </div>
        </div>
        <nav className="flex gap-1 overflow-x-auto p-2 md:flex-col">
          {links.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}>
              <Button
                variant={location.pathname === to ? "secondary" : "ghost"}
                className="w-full justify-start gap-2"
                size="sm"
              >
                <Icon className="size-4" />
                {label}
              </Button>
            </Link>
          ))}
        </nav>
      </aside>

      {/* Content */}
      <div className="flex-1 overflow-auto p-6">
        <Outlet />
      </div>
    </div>
  );
}
