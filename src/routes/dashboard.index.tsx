import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { BookOpen, Video, Bell, Clock, ArrowRight } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import {
  DashboardWelcomeBanner,
  getAcademyAccent,
} from "@/components/dashboard/DashboardShell";

type Course = { id: string; title: string; academy?: "forex" | "tech"; progress?: number };
type Session = { id: string; title: string; startsAt: string; joinUrl?: string };
type Notif = { id: string; title: string; message: string; createdAt: string; read?: boolean };
type BatchEnrollment = {
  id: string;
  batch_id?: string;
  course_id?: string;
  batch?: {
    id: string;
    name: string;
    academy: "forex" | "tech";
  };
  course?: {
    id: string;
    title: string;
    academy: "forex" | "tech";
    thumbnail_url?: string;
  };
  status: "pending" | "approved" | "rejected" | "active";
};

export const Route = createFileRoute("/dashboard/")({
  head: () => ({ meta: [{ title: "Dashboard — TECH MFA" }] }),
  component: DashboardHome,
});

function useApiList<T>(path: string) {
  const [data, setData] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  useEffect(() => {
    let cancel = false;
    api
      .get(path)
      .then((r) => {
        if (cancel) return;
        // Handle response shape: { success: true, data: { items: [] } } or { success: true, data: { enrollments/sessions/notifications: [] } }
        const payload = r.data?.data ?? r.data ?? {};
        const items = Array.isArray(payload) ? payload : (payload.items ?? payload.enrollments ?? payload.sessions ?? payload.notifications ?? []);
        setData(Array.isArray(items) ? items : []);
      })
      .catch((e) => {
        if (cancel) return;
        setError(e?.response?.data?.message || "Failed to load");
      });
    return () => {
      cancel = true;
    };
  }, [path]);
  return { data, error, loading: data === null && !error };
}

function Skeleton({ className = "" }: { className?: string }) {
  return <div className={`animate-pulse rounded-md bg-white/5 ${className}`} />;
}

function DashboardHome() {
  const { user } = useAuth();
  const accent = getAcademyAccent(user);
  const courses = useApiList<Course>("/courses");
  const sessions = useApiList<Session>("/sessions");
  const notifications = useApiList<Notif>("/notifications");
  const enrollments = useApiList<BatchEnrollment>("/enrollments/my");

  const batchEnrollments = enrollments.data?.filter((e) => e.batch_id) || [];
  const courseEnrollments = enrollments.data?.filter((e) => e.course_id && !e.batch_id) || [];

  const stats = [
    { label: "Enrolled Courses", value: courseEnrollments.length, icon: BookOpen },
    { label: "Upcoming Sessions", value: sessions.data?.length ?? 0, icon: Video },
    {
      label: "Unread Notifications",
      value: notifications.data?.filter((n) => !n.is_read).length ?? 0,
      icon: Bell,
    },
  ];

  return (
    <div className="space-y-10">
      <DashboardWelcomeBanner />

      <section className="grid gap-4 sm:grid-cols-3">
        {stats.map((s) => (
          <div key={s.label} className="rounded-2xl border border-white/5 bg-white/[0.02] p-5">
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-white/50">{s.label}</p>
              <s.icon className="h-4 w-4" style={{ color: accent.color }} />
            </div>
            <p className="mt-3 text-3xl font-bold">{s.value}</p>
          </div>
        ))}
      </section>

      <section>
        <SectionHeader title="My Courses" href="/dashboard/courses" />
        {enrollments.loading ? (
          <div className="mt-4 flex gap-4 overflow-hidden">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-40 w-72 shrink-0" />
            ))}
          </div>
        ) : courseEnrollments.length > 0 ? (
          <div className="mt-4 flex gap-4 overflow-x-auto pb-2">
            {courseEnrollments.filter(e => e.course).map((e) => (
              <CourseCard key={e.id} course={e.course!} />
            ))}
          </div>
        ) : (
          <EmptyState message="No courses enrolled yet." />
        )}
      </section>

      <section>
        <SectionHeader title="Upcoming Live Classes" href="/dashboard/sessions" />
        {sessions.loading ? (
          <div className="mt-4 space-y-3">
            {[0, 1, 2].map((i) => (
              <Skeleton key={i} className="h-16 w-full" />
            ))}
          </div>
        ) : sessions.data && sessions.data.length > 0 ? (
          <ul className="mt-4 space-y-3">
            {sessions.data.slice(0, 3).map((s) => (
              <SessionRow key={s.id} session={s} accent={accent.color} />
            ))}
          </ul>
        ) : (
          <EmptyState message="No sessions scheduled." />
        )}
      </section>

      <section>
        <SectionHeader title="Recent Notifications" href="/dashboard/notifications" />
        {notifications.loading ? (
          <Skeleton className="mt-4 h-24 w-full" />
        ) : notifications.data && notifications.data.length > 0 ? (
          <ul className="mt-4 space-y-2">
            {notifications.data.slice(0, 3).map((n) => (
              <li key={n.id} className="flex items-start gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-4">
                {!n.read && (
                  <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full" style={{ background: accent.color }} />
                )}
                <div className="min-w-0 flex-1">
                  <p className="font-medium">{n.title}</p>
                  <p className="text-sm text-white/60">{n.message}</p>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <EmptyState message="You're all caught up." />
        )}
      </section>

      {batchEnrollments.length > 0 && (
        <section>
          <SectionHeader title="Batch Applications" href="/dashboard/courses" />
          <ul className="mt-4 space-y-2">
            {batchEnrollments.slice(0, 3).map((e) => (
              <li key={e.id} className="flex items-center justify-between rounded-lg border border-white/5 bg-white/[0.02] p-4">
                <div className="min-w-0">
                  <p className="font-medium">{e.batch?.name || "Unknown Batch"}</p>
                  <p className="text-sm text-white/60">{e.batch?.academy === "forex" ? "Forex Academy" : "Tech Academy"}</p>
                </div>
                <span className={`px-2 py-0.5 rounded text-xs font-semibold ${
                  e.status === "approved" || e.status === "active" ? "bg-emerald-500/20 text-emerald-400" :
                  e.status === "rejected" ? "bg-red-500/20 text-red-400" :
                  "bg-amber-500/20 text-amber-400"
                }`}>
                  {e.status}
                </span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  );
}

function SectionHeader({ title, href }: { title: string; href: string }) {
  return (
    <div className="flex items-center justify-between">
      <h2 className="text-lg font-semibold">{title}</h2>
      <Link to={href} className="flex items-center gap-1 text-xs text-white/60 hover:text-white">
        View all <ArrowRight className="h-3 w-3" />
      </Link>
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="mt-4 rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-white/50">
      {message}
    </div>
  );
}

function CourseCard({ course }: { course: Course }) {
  const isTech = course.academy === "tech";
  const color = isTech ? "#00CFFF" : "#C9A84C";
  const progress = course.progress ?? 0;
  return (
    <div className="w-72 shrink-0 rounded-2xl border border-white/5 bg-white/[0.02] p-4">
      <div className="mb-4 h-28 rounded-lg" style={{ background: `linear-gradient(135deg, ${color}44, #0A0F2C)` }} />
      <span
        className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0A0F2C]"
        style={{ background: color }}
      >
        {isTech ? "Tech" : "Forex"}
      </span>
      <h3 className="mt-2 font-semibold">{course.title}</h3>
      <div className="mt-3">
        <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
          <div className="h-full" style={{ width: `${progress}%`, background: color }} />
        </div>
        <p className="mt-1 text-xs text-white/50">{progress}% complete</p>
      </div>
    </div>
  );
}

function SessionRow({ session, accent }: { session: Session; accent: string }) {
  const start = new Date(session.startsAt);
  const now = Date.now();
  const diffMin = (start.getTime() - now) / 60000;
  const joinable = diffMin <= 15 && diffMin >= -60;
  return (
    <li className="flex flex-col gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium">{session.title}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-white/60">
          <Clock className="h-3 w-3" />
          {isNaN(start.getTime()) ? "TBD" : start.toLocaleString()}
        </p>
      </div>
      {joinable ? (
        <a
          href={session.joinUrl || "#"}
          target="_blank"
          rel="noreferrer"
          className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0A0F2C]"
          style={{ background: accent }}
        >
          Join Class
        </a>
      ) : (
        <span className="rounded-lg border border-white/10 px-4 py-2 text-xs text-white/50">
          {isNaN(start.getTime()) ? "—" : `Starts in ${Math.max(0, Math.round(diffMin))} min`}
        </span>
      )}
    </li>
  );
}

function BatchEnrollmentRow({ enrollment, accent }: { enrollment: BatchEnrollment; accent: string }) {
  const statusColors = {
    pending: "bg-yellow-500/20 text-yellow-400 border-yellow-500/30",
    approved: "bg-green-500/20 text-green-400 border-green-500/30",
    rejected: "bg-red-500/20 text-red-400 border-red-500/30",
    active: "bg-blue-500/20 text-blue-400 border-blue-500/30",
  };

  const isTech = enrollment.batch?.academy === "tech";
  const batchAccent = isTech ? "#00CFFF" : "#C9A84C";

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium">{enrollment.batch?.name || "Unknown Batch"}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-white/60">
          <span
            className="px-2 py-0.5 rounded-full text-[10px] font-bold uppercase text-[#0A0F2C]"
            style={{ background: batchAccent }}
          >
            {isTech ? "Tech" : "Forex"}
          </span>
        </p>
      </div>
      <div className="flex items-center gap-3">
        <span
          className={`px-3 py-1 rounded-full text-xs font-semibold border ${statusColors[enrollment.status]}`}
        >
          {enrollment.status.charAt(0).toUpperCase() + enrollment.status.slice(1)}
        </span>
        {(enrollment.status === "approved" || enrollment.status === "active") && (
          <button className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0A0F2C] bg-white/10 hover:bg-white/20 transition-colors">
            Join Batch Chat
          </button>
        )}
      </div>
    </li>
  );
}