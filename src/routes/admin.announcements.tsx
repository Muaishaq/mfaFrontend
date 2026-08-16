import { createFileRoute } from "@tanstack/react-router";
import { AnnouncementsAdmin } from "@/components/admin/AnnouncementsAdmin";

export const Route = createFileRoute("/admin/announcements")({
  head: () => ({ meta: [{ title: "Admin Announcements — TECH MFA" }] }),
  component: AnnouncementsAdmin,
});
