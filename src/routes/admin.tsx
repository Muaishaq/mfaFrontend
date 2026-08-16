import { createFileRoute, Outlet } from "@tanstack/react-router";
import { AdminRoute } from "@/components/AdminRoute";
import { AdminShell } from "@/components/admin/AdminShell";

export const Route = createFileRoute("/admin")({
  head: () => ({
    meta: [
      { title: "Admin — TECH MFA" },
      { name: "description", content: "TECH MFA admin dashboard." },
    ],
  }),
  component: () => (
    <AdminRoute>
      <AdminShell>
        <Outlet />
      </AdminShell>
    </AdminRoute>
  ),
});
