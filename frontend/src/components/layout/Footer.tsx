import { Link } from "react-router-dom";
import { SPORTS, SPORT_LABELS, ROUTES } from "@/lib/constants";
import { useTheme } from "@/hooks/useTheme";

export function Footer() {
  const { theme } = useTheme();
  return (
    <footer className="border-t border-border/50 bg-card">
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {/* Brand */}
          <div>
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
            <p className="mt-3 text-sm text-muted-foreground">
              Live scores and results for all your favourite sports.
            </p>
          </div>

          {/* Sports */}
          <div>
            <h4 className="mb-3 text-sm font-semibold">Sports</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              {SPORTS.map((s) => (
                <li key={s}>
                  <Link
                    to={`${ROUTES.MATCHES}?sport=${s}`}
                    className="transition-colors hover:text-foreground"
                  >
                    {SPORT_LABELS[s]}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Quick links */}
          <div>
            <h4 className="mb-3 text-sm font-semibold">Quick Links</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  to={ROUTES.MATCHES}
                  className="transition-colors hover:text-foreground"
                >
                  Live Matches
                </Link>
              </li>
              <li>
                <Link
                  to={ROUTES.TOURNAMENTS}
                  className="transition-colors hover:text-foreground"
                >
                  Tournaments
                </Link>
              </li>
            </ul>
          </div>

          {/* Staff */}
          <div>
            <h4 className="mb-3 text-sm font-semibold">Staff</h4>
            <ul className="space-y-2 text-sm text-muted-foreground">
              <li>
                <Link
                  to={ROUTES.STAFF_LOGIN}
                  className="transition-colors hover:text-foreground"
                >
                  Staff Login
                </Link>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-8 border-t border-border/50 pt-6 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Scorify. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
