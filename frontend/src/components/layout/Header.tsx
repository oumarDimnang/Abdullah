import { Link, useLocation } from "react-router-dom";
import {
  Home,
  Trophy,
  CalendarDays,
  LogIn,
  Menu,
  X,
  Shield,
  Users,
  LogOut,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
  SheetTitle,
} from "@/components/ui/sheet";
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler";
import { useAuth } from "@/hooks/useAuth";
import { useTheme } from "@/hooks/useTheme";
import { ROUTES } from "@/lib/constants";
import { useState } from "react";

const publicLinks = [
  { to: ROUTES.HOME, label: "Home", icon: Home },
  { to: ROUTES.MATCHES, label: "Matches", icon: CalendarDays },
  { to: ROUTES.TOURNAMENTS, label: "Tournaments", icon: Trophy },
];

export function Header() {
  const { isAuthenticated, isAdmin, isModerator, user, logout } = useAuth();
  const { theme } = useTheme();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  const isActive = (path: string) => location.pathname === path;

  return (
    <header className="sticky top-0 z-50 w-full border-b border-border/50 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-14 max-w-7xl items-center justify-between px-4 sm:px-6">
        {/* Logo */}
        <Link to="/" className="flex items-center">
          <img
            src={
              theme === "dark"
                ? "/scorify_dark_logo.png"
                : "/scorify_light_logo.png"
            }
            alt="Scorify"
            className="h-6"
          />
        </Link>

        {/* Desktop nav */}
        <nav className="hidden items-center gap-1 md:flex">
          {publicLinks.map(({ to, label, icon: Icon }) => (
            <Link key={to} to={to}>
              <Button
                variant={isActive(to) ? "secondary" : "ghost"}
                size="sm"
                className="gap-1.5"
              >
                <Icon className="size-4" />
                {label}
              </Button>
            </Link>
          ))}
        </nav>

        {/* Right side */}
        <div className="hidden items-center gap-2 md:flex">
          <AnimatedThemeToggler />

          {isAuthenticated ? (
            <>
              {isAdmin && (
                <Link to={ROUTES.ADMIN_DASHBOARD}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Shield className="size-4" />
                    Admin
                  </Button>
                </Link>
              )}
              {isModerator && (
                <Link to={ROUTES.MODERATOR_DASHBOARD}>
                  <Button variant="outline" size="sm" className="gap-1.5">
                    <Users className="size-4" />
                    Moderator
                  </Button>
                </Link>
              )}
              <Button
                variant="ghost"
                size="sm"
                className="gap-1.5"
                onClick={logout}
              >
                <LogOut className="size-4" />
                {user?.username}
              </Button>
            </>
          ) : (
            <Link to={ROUTES.LOGIN}>
              <Button variant="outline" size="sm" className="gap-1.5">
                <LogIn className="size-4" />
                Login
              </Button>
            </Link>
          )}
        </div>

        {/* Mobile hamburger */}
        <div className="flex items-center gap-2 md:hidden">
          <AnimatedThemeToggler />
          <Sheet open={open} onOpenChange={setOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon">
                {open ? <X className="size-5" /> : <Menu className="size-5" />}
              </Button>
            </SheetTrigger>
            <SheetContent side="right" className="w-72 p-0">
              <SheetTitle className="sr-only">Navigation Menu</SheetTitle>
              <nav className="flex flex-col gap-1 p-4 pt-12">
                {publicLinks.map(({ to, label, icon: Icon }) => (
                  <Link key={to} to={to} onClick={() => setOpen(false)}>
                    <Button
                      variant={isActive(to) ? "secondary" : "ghost"}
                      className="w-full justify-start gap-2"
                    >
                      <Icon className="size-4" />
                      {label}
                    </Button>
                  </Link>
                ))}
                <div className="my-2 h-px bg-border" />
                {isAuthenticated ? (
                  <>
                    {isAdmin && (
                      <Link
                        to={ROUTES.ADMIN_DASHBOARD}
                        onClick={() => setOpen(false)}
                      >
                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-2"
                        >
                          <Shield className="size-4" />
                          Admin Dashboard
                        </Button>
                      </Link>
                    )}
                    {isModerator && (
                      <Link
                        to={ROUTES.MODERATOR_DASHBOARD}
                        onClick={() => setOpen(false)}
                      >
                        <Button
                          variant="ghost"
                          className="w-full justify-start gap-2"
                        >
                          <Users className="size-4" />
                          Moderator Panel
                        </Button>
                      </Link>
                    )}
                    <Button
                      variant="ghost"
                      className="w-full justify-start gap-2"
                      onClick={() => {
                        logout();
                        setOpen(false);
                      }}
                    >
                      <LogOut className="size-4" />
                      Logout ({user?.username})
                    </Button>
                  </>
                ) : (
                  <Link to={ROUTES.LOGIN} onClick={() => setOpen(false)}>
                    <Button
                      variant="outline"
                      className="w-full justify-start gap-2"
                    >
                      <LogIn className="size-4" />
                      Login
                    </Button>
                  </Link>
                )}
              </nav>
            </SheetContent>
          </Sheet>
        </div>
      </div>
    </header>
  );
}
