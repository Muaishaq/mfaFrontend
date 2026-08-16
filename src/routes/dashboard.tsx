import { createFileRoute, Outlet } from "@tanstack/react-router";
import { PrivateRoute } from "@/components/PrivateRoute";
import { DashboardShell } from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/dashboard")({
  head: () => ({
    meta: [
      { title: "Dashboard — TECH MFA" },
      { name: "description", content: "Your TECH MFA student dashboard." },
    ],
  }),
  component: () => (
    <PrivateRoute>
      <DashboardShell>
        <Outlet />
      </DashboardShell>
    </PrivateRoute>
  ),
});