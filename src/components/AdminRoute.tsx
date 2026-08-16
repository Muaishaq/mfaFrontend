import { Navigate } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { useAuth } from "@/context/AuthContext";

type Props = {
  children: ReactNode;
};

/** Route guard that only allows users with `role === "admin"`. */
export function AdminRoute({ children }: Props) {
  const { user, loading } = useAuth();

  // Show a centered spinner while the session is being restored.
  if (loading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#0A0F2C]">
        <Loader2 className="h-8 w-8 animate-spin text-[#C9A84C]" aria-label="Loading" />
      </div>
    );
  }

  // Non-admins are sent back to the student dashboard.
  if (user?.role !== "admin") {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
}

export default AdminRoute;
