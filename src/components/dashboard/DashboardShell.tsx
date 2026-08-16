import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  Home,
  BookOpen,
  Video,
  MessageSquare,
  Bell,
  User as UserIcon,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth, type AuthUser } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
  badge?: number;
};

export function getAcademyAccent(user: AuthUser | null | undefined) {
  if (user?.academy === "tech") return { color: "#00CFFF", label: "Tech", var: "var(--tech)" };
  return { color: "#C9A84C", label: "Forex", var: "var(--forex)" };
}

export function getWelcomeBannerTitle(user: AuthUser | null | undefined) {
  if (user?.academy === "tech") return "Welcome to your Tech Academy Dashboard";
  return "Welcome to your Forex Academy Dashboard";
}

export function DashboardWelcomeBanner() {
  const { user } = useAuth();
  const accent = getAcademyAccent(user);

  return (
    <section
      className="mb-10 rounded-2xl border border-white/5 p-8"
      style={{ background: `linear-gradient(135deg, ${accent.color}22 0%, #0A0F2C 60%)` }}
    >
      <p className="text-xs uppercase tracking-[0.2em]" style={{ color: accent.color }}>
        {accent.label} Academy
      </p>
      <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{getWelcomeBannerTitle(user)}</h1>
      <p className="mt-2 text-sm text-white/60">Here's what's happening today.</p>
    </section>
  );
}

export function DashboardShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);
  const accent = getAcademyAccent(user);

  const items: NavItem[] = [
    { to: "/dashboard", label: "Dashboard", icon: Home },
    { to: "/dashboard/courses", label: "My Courses", icon: BookOpen },
    { to: "/dashboard/sessions", label: "Live Classes", icon: Video },
    { to: "/dashboard/community", label: "Community", icon: MessageSquare },
    { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
    { to: "/dashboard/profile", label: "Profile", icon: UserIcon },
  ];

  const initials =
    user?.name?.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "S";

  const handleLogout = () => {
    logout();
    navigate({ to: "/" });
  };

  const isActive = (to: string) =>
    to === "/dashboard" ? pathname === "/dashboard" : pathname.startsWith(to);

  const SidebarInner = (
    <div className="flex h-full flex-col">
      <div className="px-6 pt-6">
        <Link to="/" className="font-display text-xl font-bold tracking-wide text-white">
          TECH<span style={{ color: accent.color }}>MFA</span>
        </Link>
      </div>

      <div className="mt-6 flex items-center gap-3 px-6 pb-6">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold text-[#0A0F2C]"
          style={{ background: accent.color }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user?.name || "Student"}</p>
          <p className="truncate text-xs" style={{ color: accent.color }}>
            {accent.label} Academy
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3">
        {items.map((it) => {
          const active = isActive(it.to);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex items-center justify-between rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/5 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
              style={active ? { borderLeft: `3px solid ${accent.color}` } : undefined}
            >
              <span className="flex items-center gap-3">
                <Icon className="h-4 w-4" />
                {it.label}
              </span>
              {it.badge ? (
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold text-[#0A0F2C]"
                  style={{ background: accent.color }}
                >
                  {it.badge}
                </span>
              ) : null}
            </Link>
          );
        })}
      </nav>

      <div className="p-3">
        <button
          onClick={handleLogout}
          className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium text-white/70 transition-colors hover:bg-white/5 hover:text-white"
        >
          <LogOut className="h-4 w-4" />
          Log out
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#0A0F2C] text-white">
      {/* Mobile header */}
      <header className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 bg-[#0A0F2C]/90 px-4 py-3 backdrop-blur md:hidden">
        <Link to="/" className="font-display text-lg font-bold text-white">
          TECH<span style={{ color: accent.color }}>MFA</span>
        </Link>
        <button
          onClick={() => setMobileOpen((v) => !v)}
          className="rounded-md p-2 text-white/80 hover:bg-white/5"
          aria-label="Toggle menu"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </header>

      <div className="flex">
        {/* Desktop sidebar */}
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/5 bg-[#080C24] md:block">
          {SidebarInner}
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="absolute left-0 top-0 h-full w-72 border-r border-white/5 bg-[#080C24]"
              onClick={(e) => e.stopPropagation()}
            >
              {SidebarInner}
            </aside>
          </div>
        )}

        <main className="min-w-0 flex-1 pb-24 md:pb-0">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10 animate-in fade-in duration-300">
            {children}
          </div>
        </main>
      </div>

      {/* Mobile bottom tab bar */}
      <nav className="fixed inset-x-0 bottom-0 z-30 flex items-center justify-around border-t border-white/10 bg-[#080C24]/95 px-2 py-2 backdrop-blur md:hidden">
        {items.slice(0, 5).map((it) => {
          const active = isActive(it.to);
          const Icon = it.icon;
          return (
            <Link
              key={it.to}
              to={it.to}
              className="flex flex-1 flex-col items-center gap-0.5 rounded-md py-1 text-[10px]"
              style={{ color: active ? accent.color : "rgba(255,255,255,0.6)" }}
            >
              <Icon className="h-5 w-5" />
              <span className="truncate">{it.label.split(" ")[0]}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}

export default DashboardShell;