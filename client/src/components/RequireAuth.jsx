import { Navigate, useLocation } from "react-router-dom";

export default function RequireAuth({ user, admin, children }) {
  const location = useLocation();
  if (!user) return <Navigate to="/signin" replace state={{ from: location.pathname }} />;
  if (admin && user.role !== "admin") return <Navigate to="/" replace />;
  return children;
}
