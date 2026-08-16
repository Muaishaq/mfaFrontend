import { Link } from "@tanstack/react-router";

type Variant = "forex" | "tech";

const palettes: Record<Variant, { color: string; other: Variant; otherLabel: string; otherColor: string }> = {
  forex: { color: "#C9A84C", other: "tech", otherLabel: "Switch to Tech Academy", otherColor: "#00CFFF" },
  tech: { color: "#00CFFF", other: "forex", otherLabel: "Switch to Forex Academy", otherColor: "#C9A84C" },
};

export function AcademyNav({ variant }: { variant: Variant }) {
  const p = palettes[variant];
  const loginTo = variant === "forex" ? "/forex/login" : "/tech/login";
  const registerTo = variant === "forex" ? "/forex/register" : "/tech/register";
  const switchTo = p.other === "forex" ? "/forex" : "/tech";
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 backdrop-blur-md border-b"
      style={{
        background: "rgba(10, 15, 44, 0.85)",
        borderColor: "rgba(255,255,255,0.1)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-6 py-4">
        <Link to="/" className="font-display text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
          MFA
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: p.color }} />
        </Link>
        <nav className="hidden gap-6 text-sm text-white/70 md:flex">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to={variant === "forex" ? "/forex" : "/tech"} className="hover:text-white transition">
            {variant === "forex" ? "Forex Academy" : "Tech Academy"}
          </Link>
          <Link
            to={switchTo}
            className="transition hover:text-white"
            style={{ color: p.otherColor }}
          >
            {p.otherLabel}
          </Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to={loginTo}
            className="rounded-md border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
          >
            Login
          </Link>
          <Link
            to={registerTo}
            className="rounded-md px-4 py-2 text-sm font-semibold transition hover:opacity-90"
            style={{ background: p.color, color: "#0A0F2C" }}
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}