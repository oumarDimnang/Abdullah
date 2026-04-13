import { Link, Outlet, useLocation } from "react-router-dom";
import {
  LayoutDashboard,
  Trophy,
  Users,
  FileText,
  ChevronLeft,
  Shield,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { ROUTES } from "@/lib/constants";

const links = [
  { to: ROUTES.ADMIN_DASHBOARD, label: "Dashboard", icon: LayoutDashboard },
  { to: ROUTES.ADMIN_TOURNAMENTS, label: "Tournaments", icon: Trophy },
  { to: ROUTES.ADMIN_USERS, label: "Users", icon: Users },
  { to: ROUTES.ADMIN_REPORTS, label: "Reports", icon: FileText },
];

export function AdminLayout() {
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
            <Shield className="size-4 text-primary" />
            <span className="font-semibold">Admin Panel</span>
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
