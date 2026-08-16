import { createFileRoute } from "@tanstack/react-router";
import { AcademyAuthForm } from "@/components/AcademyAuthForm";
import { TechVisual } from "@/components/academy/TechVisual";
import { AcademyNav } from "@/components/AcademyNav";

export const Route = createFileRoute("/tech/register")({
  head: () => ({
    meta: [
      { title: "Join the Tech Academy — TECH MFA" },
      { name: "description", content: "Create your TECH MFA Tech Academy account." },
    ],
  }),
  component: TechRegisterPage,
});

function TechRegisterPage() {
  return (
    <main className="min-h-screen w-full text-foreground" style={{ background: "#0D1535" }}>
      <AcademyNav variant="tech" />
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <div
          className="order-1 relative overflow-hidden border-b lg:border-b-0 lg:border-r"
          style={{
            background: "#0D1535",
            borderColor: "rgba(0,207,255,0.18)",
            minHeight: "30vh",
            animation: "zoomFade 900ms ease-out both",
          }}
        >
          <TechVisual />
        </div>
        <div
          className="order-2 flex items-center justify-center px-6 py-12 lg:px-16"
          style={{ animation: "slideInRight 700ms ease-out both" }}
        >
          <AcademyAuthForm variant="tech" mode="register" academy="tech" />
        </div>
      </div>
    </main>
  );
}
