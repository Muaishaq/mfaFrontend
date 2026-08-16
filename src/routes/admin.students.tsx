import { createFileRoute } from "@tanstack/react-router";
import { StudentsAdmin } from "@/components/admin/StudentsAdmin";

export const Route = createFileRoute("/admin/students")({
  head: () => ({ meta: [{ title: "Admin Students — TECH MFA" }] }),
  component: StudentsAdmin,
});
