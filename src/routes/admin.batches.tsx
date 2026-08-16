import { createFileRoute } from "@tanstack/react-router";
import { BatchesAdmin } from "@/components/admin/BatchesAdmin";

export const Route = createFileRoute("/admin/batches")({
  head: () => ({ meta: [{ title: "Admin Batches — TECH MFA" }] }),
  component: BatchesAdmin,
});
