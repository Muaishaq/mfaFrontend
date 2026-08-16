import { useState, type ReactNode } from "react";
import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import {
  LayoutDashboard,
  BookOpen,
  Layers,
  GraduationCap,
  Video,
  CreditCard,
  Megaphone,
  LogOut,
  Menu,
  X,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/lib/utils";

/** Admin accent color used across the shell. */
const ADMIN_ACCENT = "#C9A84C";
const ADMIN_BG = "#0A0F2C";
const ADMIN_SIDEBAR_BG = "#080C24";

type NavItem = {
  to: string;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
};

const NAV_ITEMS: NavItem[] = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/batches", label: "Batches", icon: Layers },
  { to: "/admin/students", label: "Students", icon: GraduationCap },
  { to: "/admin/sessions", label: "Live Sessions", icon: Video },
  { to: "/admin/transactions", label: "Transactions", icon: CreditCard },
  { to: "/admin/announcements", label: "Announcements", icon: Megaphone },
];

/** Admin layout shell with collapsible sidebar and gold accent styling. */
export function AdminShell({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [mobileOpen, setMobileOpen] = useState(false);

  const initials =
    user?.name?.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase() ||
    user?.email?.[0]?.toUpperCase() ||
    "A";

  const handleLogout = () => {
    logout();
    navigate({ to: "/" });
  };

  // Exact match for overview; prefix match for nested admin pages.
  const isActive = (to: string) =>
    to === "/admin" ? pathname === "/admin" : pathname.startsWith(to);

  const SidebarInner = (
    <div className="flex h-full flex-col">
      {/* MFA logo */}
      <div className="px-6 pt-6">
        <Link to="/" className="font-display text-xl font-bold tracking-wide text-white">
          TECH<span style={{ color: ADMIN_ACCENT }}>MFA</span>
        </Link>
      </div>

      {/* Admin identity + badge */}
      <div className="mt-6 flex items-center gap-3 px-6 pb-6">
        <div
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-sm font-semibold"
          style={{ background: ADMIN_ACCENT, color: ADMIN_BG }}
        >
          {initials}
        </div>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">{user?.name || "Admin"}</p>
          <span
            className="mt-1 inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider"
            style={{ background: `${ADMIN_ACCENT}22`, color: ADMIN_ACCENT }}
          >
            Administrator
          </span>
        </div>
      </div>

      {/* Primary navigation */}
      <nav className="flex-1 space-y-1 px-3">
        {NAV_ITEMS.map((item) => {
          const active = isActive(item.to);
          const Icon = item.icon;
          return (
            <Link
              key={item.to}
              to={item.to}
              onClick={() => setMobileOpen(false)}
              className={cn(
                "group flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors",
                active
                  ? "bg-white/5 text-white"
                  : "text-white/60 hover:bg-white/5 hover:text-white",
              )}
              style={active ? { borderLeft: `3px solid ${ADMIN_ACCENT}` } : undefined}
            >
              <Icon className="h-4 w-4" />
              {item.label}
            </Link>
          );
        })}
      </nav>

      {/* Logout */}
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
    <div className="min-h-screen text-white" style={{ background: ADMIN_BG }}>
      {/* Mobile header with hamburger */}
      <header
        className="sticky top-0 z-30 flex items-center justify-between border-b border-white/5 px-4 py-3 backdrop-blur md:hidden"
        style={{ background: `${ADMIN_BG}e6` }}
      >
        <Link to="/" className="font-display text-lg font-bold text-white">
          TECH<span style={{ color: ADMIN_ACCENT }}>MFA</span>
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
        <aside
          className="sticky top-0 hidden h-screen w-64 shrink-0 border-r border-white/5 md:block"
          style={{ background: ADMIN_SIDEBAR_BG }}
        >
          {SidebarInner}
        </aside>

        {/* Mobile drawer */}
        {mobileOpen && (
          <div
            className="fixed inset-0 z-40 bg-black/60 md:hidden"
            onClick={() => setMobileOpen(false)}
          >
            <aside
              className="absolute left-0 top-0 h-full w-72 border-r border-white/5"
              style={{ background: ADMIN_SIDEBAR_BG }}
              onClick={(e) => e.stopPropagation()}
            >
              {SidebarInner}
            </aside>
          </div>
        )}

        {/* Page content */}
        <main className="min-w-0 flex-1">
          <div className="mx-auto max-w-6xl px-4 py-6 md:px-8 md:py-10 animate-in fade-in duration-300">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}

export default AdminShell;
