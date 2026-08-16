import { createFileRoute } from "@tanstack/react-router";
import { TransactionsAdmin } from "@/components/admin/TransactionsAdmin";

export const Route = createFileRoute("/admin/transactions")({
  head: () => ({ meta: [{ title: "Admin Transactions — TECH MFA" }] }),
  component: TransactionsAdmin,
});
