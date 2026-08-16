import { createFileRoute } from "@tanstack/react-router";
import { AcademyAuthForm } from "@/components/AcademyAuthForm";
import { ForexVisual } from "@/components/academy/ForexVisual";
import { AcademyNav } from "@/components/AcademyNav";

export const Route = createFileRoute("/forex/register")({
  head: () => ({
    meta: [
      { title: "Join the Forex Academy — TECH MFA" },
      { name: "description", content: "Create your TECH MFA Forex Academy account." },
    ],
  }),
  component: ForexRegisterPage,
});

function ForexRegisterPage() {
  return (
    <main className="min-h-screen w-full text-foreground" style={{ background: "#0A0F2C" }}>
      <AcademyNav variant="forex" />
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-2">
        <div
          className="order-2 flex items-center justify-center px-6 py-12 lg:order-1 lg:px-16"
          style={{ animation: "slideInLeft 700ms ease-out both" }}
        >
          <AcademyAuthForm variant="forex" mode="register" academy="forex" />
        </div>
        <div
          className="order-1 relative overflow-hidden border-b lg:order-2 lg:border-b-0 lg:border-l"
          style={{
            background: "#0A0F2C",
            borderColor: "rgba(201,168,76,0.18)",
            minHeight: "30vh",
            animation: "zoomFade 900ms ease-out both",
          }}
        >
          <ForexVisual />
        </div>
      </div>
    </main>
  );
}
