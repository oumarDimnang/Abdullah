import { Navigate } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { ROUTES } from "@/lib/constants";

interface RoleRouteProps {
  children: React.ReactNode;
  roles: string[];
}

/**
 * Wraps a route that requires the user to have one of the listed roles.
 * Assumes user is already authenticated (use inside ProtectedRoute or similar layout).
 */
export function RoleRoute({ children, roles }: RoleRouteProps) {
  const { user } = useAuth();

  if (!user || !roles.includes(user.role)) {
    return <Navigate to={ROUTES.HOME} replace />;
  }

  return <>{children}</>;
}
