import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "TECH MFA — Forex & Tech Academy" },
      {
        name: "description",
        content:
          "TECH MFA is a dual academy for elite Forex traders and ambitious technologists.",
      },
      { property: "og:title", content: "TECH MFA — Forex & Tech Academy" },
      {
        property: "og:description",
        content: "Master the markets. Master the machine. Two academies, one platform.",
      },
    ],
  }),
  component: Landing,
});

function Landing() {
  return (
    <div className="min-h-screen bg-[#0A0F2C] text-foreground">
      <Nav />
      <SplitHero />
      <WhySection />
      <CoursesSection />
      <CtaBanner />
      <Footer />
    </div>
  );
}

function Nav() {
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  return (
    <header
      className="fixed inset-x-0 top-0 z-50 transition-all duration-300 backdrop-blur-md border-b"
      style={{
        background: scrolled ? "#0A0F2C" : "rgba(10, 15, 44, 0.85)",
        borderColor: "rgba(255,255,255,0.1)",
      }}
    >
      <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
        <Link to="/" className="font-display text-xl font-bold tracking-tight text-white flex items-center gap-1.5">
          MFA
          <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "#C9A84C" }} />
        </Link>
        <nav className="hidden gap-8 text-sm text-white/70 md:flex">
          <Link to="/" className="hover:text-white transition">Home</Link>
          <Link to="/forex" className="hover:text-white transition">Forex Academy</Link>
          <Link to="/tech" className="hover:text-white transition">Tech Academy</Link>
        </nav>
        <div className="flex items-center gap-2">
          <Link
            to="/auth/login"
            className="rounded-md border border-white/30 px-4 py-2 text-sm font-medium text-white hover:bg-white/10 transition"
          >
            Login
          </Link>
          <Link
            to="/auth/register"
            className="rounded-md px-4 py-2 text-sm font-semibold transition hover:opacity-90"
            style={{ background: "#C9A84C", color: "#0A0F2C" }}
          >
            Register
          </Link>
        </div>
      </div>
    </header>
  );
}

function SplitHero() {
  const [hover, setHover] = useState<"forex" | "tech" | null>(null);

  return (
    <section className="relative w-full min-h-screen flex flex-col md:flex-row overflow-hidden">
      {/* Center divider */}
      <div
        aria-hidden
        className="hidden md:block absolute top-0 bottom-0 left-1/2 w-px z-20 pointer-events-none transition-all duration-500"
        style={{
          background:
            "linear-gradient(180deg, transparent, rgba(255,255,255,0.4), transparent)",
          boxShadow: hover
            ? "0 0 24px rgba(255,255,255,0.7)"
            : "0 0 12px rgba(255,255,255,0.3)",
        }}
      />

      {/* LEFT — Forex */}
      <div
        onMouseEnter={() => setHover("forex")}
        onMouseLeave={() => setHover(null)}
        className="relative flex-1 min-h-screen md:min-h-0 md:h-screen overflow-hidden transition-all duration-500 ease-out"
        style={{
          backgroundColor: "#0A0F2C",
          filter: hover === "forex" ? "brightness(1.15)" : "brightness(1)",
          transform: hover === "forex" ? "scale(1.02)" : "scale(1)",
          zIndex: hover === "forex" ? 10 : 1,
        }}
      >
        <ForexAnimation />
        <div className="relative z-10 flex h-full min-h-screen md:min-h-0 flex-col items-center justify-center px-8 text-center">
          <h2
            className="font-display text-5xl md:text-7xl font-bold tracking-tight transition-all duration-500"
            style={{
              color: "#C9A84C",
              textShadow:
                hover === "forex"
                  ? "0 0 60px rgba(201,168,76,0.7)"
                  : "0 0 40px rgba(201,168,76,0.35)",
            }}
          >
            Forex Academy
          </h2>
          <p
            className="mt-4 max-w-md text-base md:text-lg transition-colors duration-500"
            style={{ color: hover === "forex" ? "#ffffff" : "rgba(255,255,255,0.8)" }}
          >
            Master the markets with Smart Money Concepts
          </p>
          <Link
            to="/forex"
            className="mt-8 inline-flex items-center justify-center rounded-md border-2 px-7 py-3 text-sm font-semibold transition-all duration-500"
            style={{
              borderColor: "#C9A84C",
              color: hover === "forex" ? "#0A0F2C" : "#C9A84C",
              background: hover === "forex" ? "#C9A84C" : "transparent",
              boxShadow:
                hover === "forex"
                  ? "0 0 28px rgba(201,168,76,0.55)"
                  : "0 0 0 rgba(201,168,76,0)",
            }}
          >
            Start Trading Journey
          </Link>
        </div>
      </div>

      {/* RIGHT — Tech */}
      <div
        onMouseEnter={() => setHover("tech")}
        onMouseLeave={() => setHover(null)}
        className="relative flex-1 min-h-screen md:min-h-0 md:h-screen overflow-hidden transition-all duration-500 ease-out"
        style={{
          backgroundColor: "#0D1535",
          filter: hover === "tech" ? "brightness(1.15)" : "brightness(1)",
          transform: hover === "tech" ? "scale(1.02)" : "scale(1)",
          zIndex: hover === "tech" ? 10 : 1,
        }}
      >
        <TechAnimation />
        <div className="relative z-10 flex h-full min-h-screen md:min-h-0 flex-col items-center justify-center px-8 text-center">
          <h2
            className="font-display text-5xl md:text-7xl font-bold tracking-tight transition-all duration-500"
            style={{
              color: "#00CFFF",
              textShadow:
                hover === "tech"
                  ? "0 0 60px rgba(0,207,255,0.8)"
                  : "0 0 40px rgba(0,207,255,0.4)",
            }}
          >
            Tech Academy
          </h2>
          <p
            className="mt-4 max-w-md text-base md:text-lg transition-colors duration-500"
            style={{ color: hover === "tech" ? "#ffffff" : "rgba(255,255,255,0.8)" }}
          >
            Learn to build real software from scratch
          </p>
          <Link
            to="/tech"
            className="mt-8 inline-flex items-center justify-center rounded-md border-2 px-7 py-3 text-sm font-semibold transition-all duration-500"
            style={{
              borderColor: "#00CFFF",
              color: hover === "tech" ? "#0A0F2C" : "#00CFFF",
              background: hover === "tech" ? "#00CFFF" : "transparent",
              boxShadow:
                hover === "tech"
                  ? "0 0 28px rgba(0,207,255,0.6)"
                  : "0 0 0 rgba(0,207,255,0)",
            }}
          >
            Start Coding Journey
          </Link>
        </div>
      </div>
    </section>
  );
}

function ForexAnimation() {
  const candles = Array.from({ length: 12 }, (_, i) => i);
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none">
      <svg
        viewBox="0 0 600 400"
        preserveAspectRatio="none"
        className="absolute inset-0 w-full h-full opacity-40"
      >
        {candles.map((i) => {
          const x = 30 + i * 45;
          return (
            <g key={i} style={{ animation: `candleGrow 4s ease-in-out ${i * 0.25}s infinite` }}>
              <line x1={x} y1={80} x2={x} y2={320} stroke="#C9A84C" strokeWidth="1" opacity="0.5" />
              <rect x={x - 10} y={150 + (i % 3) * 20} width="20" height={60 + (i % 4) * 15} fill="#C9A84C" opacity="0.7" />
            </g>
          );
        })}
        <line
          x1="0"
          y1="200"
          x2="600"
          y2="200"
          stroke="#C9A84C"
          strokeWidth="1"
          style={{ animation: "pulseLine 2s ease-in-out infinite" }}
        />
      </svg>
      <FloatingItem text="EUR/USD 1.0875" top="20%" left="10%" delay="0s" color="#C9A84C" />
      <FloatingItem text="GBP/USD 1.2643" top="60%" left="75%" delay="2s" color="#C9A84C" />
      <FloatingItem text="XAU/USD 2381.5" top="40%" left="55%" delay="4s" color="#C9A84C" />
      <FloatingItem text="+2.4%" top="30%" left="80%" delay="1s" color="#2ECC71" />
      <FloatingItem text="-1.2%" top="70%" left="15%" delay="3s" color="#E74C3C" />
      <FloatingItem text="+0.8%" top="50%" left="35%" delay="5s" color="#2ECC71" />
    </div>
  );
}

function FloatingItem({
  text, top, left, delay, color,
}: {
  text: string; top: string; left: string; delay: string; color: string;
}) {
  return (
    <span
      className="absolute text-xs md:text-sm font-mono tabular-nums"
      style={{
        top, left, color,
        animation: `floatUp 8s ease-in-out ${delay} infinite`,
        textShadow: `0 0 10px ${color}55`,
      }}
    >
      {text}
    </span>
  );
}

function TechAnimation() {
  const codeLines = [
    "const trade = async () => {",
    "  await market.connect();",
    "  return profit++;",
    "};",
    "function build(idea) {",
    "  return idea.ship();",
    "}",
  ];
  return (
    <div aria-hidden className="absolute inset-0 pointer-events-none overflow-hidden">
      <div className="absolute inset-0 p-8 font-mono text-xs md:text-sm opacity-30">
        {codeLines.map((line, i) => (
          <div
            key={i}
            className="whitespace-nowrap overflow-hidden"
            style={{
              color: "#00CFFF",
              width: 0,
              animation: `typeLine 8s steps(40, end) ${i * 1.2}s infinite`,
              marginTop: `${i * 1.5}rem`,
            }}
          >
            {line}
          </div>
        ))}
      </div>
      <span
        className="absolute"
        style={{
          top: "55%", left: "30%",
          width: "2px", height: "18px",
          background: "#00CFFF",
          animation: "blink 1s steps(2) infinite",
          boxShadow: "0 0 8px #00CFFF",
        }}
      />
      <FloatingItem text="</>" top="20%" left="75%" delay="0s" color="#00CFFF" />
      <FloatingItem text="{ }" top="65%" left="15%" delay="2s" color="#00CFFF" />
      <FloatingItem text="( )" top="40%" left="80%" delay="4s" color="#00CFFF" />
      <FloatingItem text="=>" top="75%" left="60%" delay="1s" color="#00CFFF" />
      <FloatingItem text="</>" top="15%" left="40%" delay="3s" color="#00CFFF" />
    </div>
  );
}

function WhySection() {
  const items = [
    { title: "Expert Mentorship", desc: "1:1 coaching with traders and engineers shipping in the real world." },
    { title: "Live Trading Sessions", desc: "Sit beside mentors during live market hours and live build sprints." },
    { title: "Community", desc: "A private network of ambitious peers across markets and tech." },
  ];
  return (
    <section className="bg-[#0A0F2C] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl md:text-5xl font-bold text-white text-center">Why MFA?</h2>
        <p className="mt-3 text-center text-white/60">Built for serious learners who want outcomes, not noise.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {items.map((it) => (
            <div key={it.title} className="rounded-2xl border border-white/10 bg-white/[0.03] p-8 transition hover:border-[#C9A84C]/50">
              <h3 className="font-display text-xl font-semibold text-white">{it.title}</h3>
              <p className="mt-3 text-sm text-white/70 leading-relaxed">{it.desc}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CoursesSection() {
  const courses = [
    { tag: "FOREX", title: "Smart Money Concepts 101", accent: "#C9A84C" },
    { tag: "TECH", title: "Full-Stack Foundations", accent: "#00CFFF" },
    { tag: "FOREX", title: "Risk & Psychology Mastery", accent: "#C9A84C" },
  ];
  return (
    <section className="bg-[#0D1535] px-6 py-24">
      <div className="mx-auto max-w-6xl">
        <h2 className="font-display text-4xl md:text-5xl font-bold text-white text-center">Our Courses</h2>
        <p className="mt-3 text-center text-white/60">A preview of what's inside each academy.</p>
        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {courses.map((c) => (
            <div key={c.title} className="group relative overflow-hidden rounded-2xl border border-white/10 bg-[#0A0F2C] p-8 transition hover:-translate-y-1">
              <div
                className="aspect-video w-full rounded-lg mb-6"
                style={{
                  background: `linear-gradient(135deg, ${c.accent}22, transparent 70%), #0A0F2C`,
                  border: `1px solid ${c.accent}44`,
                }}
              />
              <span className="text-xs font-semibold tracking-[0.2em]" style={{ color: c.accent }}>{c.tag}</span>
              <h3 className="mt-2 font-display text-xl font-semibold text-white">{c.title}</h3>
              <p className="mt-3 text-sm text-white/60">8 weeks • cohort-based • mentor-led</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function CtaBanner() {
  return (
    <section className="relative px-6 py-20 overflow-hidden" style={{ background: "linear-gradient(135deg, #0A0F2C, #0D1535)" }}>
      <div
        aria-hidden
        className="absolute inset-0 opacity-50"
        style={{
          background:
            "radial-gradient(50% 60% at 30% 50%, rgba(201,168,76,0.18), transparent 70%), radial-gradient(50% 60% at 70% 50%, rgba(0,207,255,0.18), transparent 70%)",
        }}
      />
      <div className="relative mx-auto max-w-4xl text-center">
        <h2 className="font-display text-3xl md:text-4xl font-bold text-white">Next Batch Opening Soon</h2>
        <p className="mt-3 text-white/70">Register your interest and get early access to enrollment.</p>
        <Link
          to="/auth/register"
          className="mt-8 inline-flex rounded-md px-7 py-3 text-sm font-semibold transition hover:opacity-90"
          style={{ background: "#C9A84C", color: "#0A0F2C" }}
        >
          Register Your Interest
        </Link>
      </div>
    </section>
  );
}

function Footer() {
  return (
    <footer className="bg-[#070B22] border-t border-white/5 px-6 py-12">
      <div className="mx-auto max-w-6xl flex flex-col md:flex-row items-start md:items-center justify-between gap-8">
        <div>
          <Link to="/" className="font-display text-xl font-bold text-white flex items-center gap-1.5">
            MFA
            <span className="inline-block h-1.5 w-1.5 rounded-full" style={{ background: "#C9A84C" }} />
          </Link>
          <p className="mt-2 text-xs text-white/50">© {new Date().getFullYear()} TECH MFA. All rights reserved.</p>
        </div>
        <nav className="flex flex-wrap gap-6 text-sm text-white/60">
          <Link to="/forex" className="hover:text-white">Forex</Link>
          <Link to="/tech" className="hover:text-white">Tech</Link>
          <Link to="/auth/login" className="hover:text-white">Login</Link>
          <Link to="/auth/register" className="hover:text-white">Register</Link>
        </nav>
        {/* Social Media Links */}
        <div className="flex gap-3 flex-wrap">
          {[
            { label: "YouTube", url: "https://youtube.com/@Muaishaq", color: "#FF0000" },
            { label: "Instagram", url: "https://instagram.com/Muaishaq", color: "#E1306C" },
            { label: "Forex IG", url: "https://instagram.com/muaishaqforexacademy", color: "#C9A84C" },
            { label: "Tech IG", url: "https://instagram.com/techiemuaishaq", color: "#00CFFF" },
            { label: "Twitter/X", url: "https://x.com/Muaishaq", color: "#1DA1F2" },
            { label: "TikTok", url: "https://tiktok.com/@Muaishaq", color: "#69C9D0" },
          ].map((s) => (
            <a
              key={s.label}
              href={s.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={s.label}
              className="h-9 px-3 rounded-full border border-white/15 grid place-items-center text-xs transition hover:border-white/40"
              style={{ color: s.color }}
            >
              {s.label}
            </a>
          ))}
        </div>
      </div>
    </footer>
  );
}
