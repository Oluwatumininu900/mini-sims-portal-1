import { useSelector } from "react-redux";
import { Navigate } from "react-router-dom";

/** Gates a route to specific roles; redirects everyone else to /dashboard. */
export default function ProtectedRoute({ roles, children }) {
  const role = useSelector((s) => s.session.role);
  if (!roles.includes(role)) return <Navigate to="/dashboard" replace />;
  return children;
}