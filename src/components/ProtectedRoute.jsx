import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

// Guards /dashboard and /notes: only signed-in, email-verified @ac.bd users get through.
export default function ProtectedRoute() {
  const { loading, isAllowed } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <p className="py-24 text-center text-sm text-muted-foreground" role="status">
        Checking your session…
      </p>
    );
  }

  if (!isAllowed) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }

  return <Outlet />;
}
