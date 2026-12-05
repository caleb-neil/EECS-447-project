import { Navigate, Outlet } from "react-router-dom";
import { homePath, isAdministrator, useAuth } from "./context";

// Guards a group of routes. Logged-out users go to /login; users with the
// wrong role go to their own home page. The backend checks roles again on
// every request, so this is for navigation, not security.
export default function RequireRole({ role, administratorOnly = false, children }) {
  const { user, loading } = useAuth();

  if (loading) return <p className="muted page">Loading…</p>;
  if (!user) return <Navigate to="/login" replace />;
  if (role && user.role !== role) return <Navigate to={homePath(user)} replace />;
  if (administratorOnly && !isAdministrator(user)) return <Navigate to={homePath(user)} replace />;
  return children ?? <Outlet />;
}
