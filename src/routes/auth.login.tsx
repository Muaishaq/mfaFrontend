import { createFileRoute } from "@tanstack/react-router";
import { AuthChoice } from "@/components/AuthChoice";

export const Route = createFileRoute("/auth/login")({
  head: () => ({
    meta: [
      { title: "Login — TECH MFA" },
      { name: "description", content: "Choose your academy to sign in." },
    ],
  }),
  component: () => <AuthChoice mode="login" />,
});