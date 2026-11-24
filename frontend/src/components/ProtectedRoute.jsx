import { Navigate, Outlet } from "react-router-dom";
import { Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { authed, checking } = useAuth();

  if (checking) {
    return (
      <div className="grid min-h-screen place-items-center bg-bg text-accent">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }
  if (!authed) return <Navigate to="/login" replace />;

  return <Outlet />;
}
