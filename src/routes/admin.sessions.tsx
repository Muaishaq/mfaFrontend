import { createFileRoute } from "@tanstack/react-router";
import { SessionsAdmin } from "@/components/admin/SessionsAdmin";

export const Route = createFileRoute("/admin/sessions")({
  head: () => ({ meta: [{ title: "Admin Sessions — TECH MFA" }] }),
  component: SessionsAdmin,
});
