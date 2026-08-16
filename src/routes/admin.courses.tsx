import { createFileRoute } from "@tanstack/react-router";
import CoursesAdmin from "@/components/admin/CoursesAdmin";

export const Route = createFileRoute("/admin/courses")({
  head: () => ({ meta: [{ title: "Admin Courses — TECH MFA" }] }),
  component: CoursesAdmin,
});
