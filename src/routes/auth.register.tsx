import { createFileRoute } from "@tanstack/react-router";
import { AuthChoice } from "@/components/AuthChoice";

export const Route = createFileRoute("/auth/register")({
  head: () => ({
    meta: [
      { title: "Create account — TECH MFA" },
      { name: "description", content: "Choose your academy to sign up." },
    ],
  }),
  component: () => <AuthChoice mode="register" />,
});
