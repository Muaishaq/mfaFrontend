import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getAcademyAccent } from "@/components/dashboard/DashboardShell";

type Session = {
  id: string;
  title: string;
  startsAt: string;
  durationMin?: number;
  batch?: string;
  joinUrl?: string;
  recordingUrl?: string;
};

export const Route = createFileRoute("/dashboard/sessions")({
  head: () => ({ meta: [{ title: "Live Classes — TECH MFA" }] }),
  component: SessionsPage,
});

function SessionsPage() {
  const { user } = useAuth();
  const accent = getAcademyAccent(user as unknown as { academy?: string } | null);
  const [data, setData] = useState<Session[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/sessions")
      .then((r) => setData(Array.isArray(r.data) ? r.data : r.data?.items ?? []))
      .catch((e) => setError(e?.response?.data?.message || "Could not load sessions"));
  }, []);

  if (error) return <p className="text-sm text-red-400">{error}</p>;
  if (!data)
    return (
      <div className="space-y-3">
        {[0, 1, 2].map((i) => (
          <div key={i} className="h-24 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    );

  const now = Date.now();
  const upcoming = data.filter((s) => new Date(s.startsAt).getTime() >= now - 60 * 60000);
  const past = data.filter((s) => new Date(s.startsAt).getTime() < now - 60 * 60000);

  return (
    <div className="space-y-10">
      <section>
        <h1 className="mb-4 text-2xl font-semibold">Upcoming Live Classes</h1>
        {upcoming.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 p-6 text-center text-sm text-white/50">
            No upcoming sessions.
          </p>
        ) : (
          <ul className="space-y-3">
            {upcoming.map((s) => (
              <SessionCard key={s.id} session={s} accent={accent.color} />
            ))}
          </ul>
        )}
      </section>

      <section>
        <h2 className="mb-4 text-lg font-semibold text-white/80">Past Sessions</h2>
        {past.length === 0 ? (
          <p className="text-sm text-white/50">No past sessions yet.</p>
        ) : (
          <ul className="space-y-3">
            {past.map((s) => (
              <li key={s.id} className="flex items-center justify-between rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <div>
                  <p className="font-medium">{s.title}</p>
                  <p className="text-xs text-white/50">{new Date(s.startsAt).toLocaleString()}</p>
                </div>
                {s.recordingUrl ? (
                  <a href={s.recordingUrl} target="_blank" rel="noreferrer" className="text-xs underline" style={{ color: accent.color }}>
                    Watch recording
                  </a>
                ) : (
                  <span className="text-xs text-white/40">No recording</span>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function SessionCard({ session, accent }: { session: Session; accent: string }) {
  const start = new Date(session.startsAt);
  const [now, setNow] = useState(Date.now());
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 30000);
    return () => clearInterval(t);
  }, []);
  const diffMin = (start.getTime() - now) / 60000;
  const joinable = diffMin <= 15 && diffMin >= -60;

  return (
    <li className="flex flex-col gap-3 rounded-xl border border-white/5 bg-white/[0.02] p-4 sm:flex-row sm:items-center sm:justify-between">
      <div className="min-w-0">
        <p className="font-medium">{session.title}</p>
        <p className="mt-1 flex items-center gap-2 text-xs text-white/60">
          <Clock className="h-3 w-3" />
          {isNaN(start.getTime()) ? "TBD" : start.toLocaleString()}
          {session.durationMin ? ` · ${session.durationMin} min` : ""}
          {session.batch ? ` · ${session.batch}` : ""}
        </p>
      </div>
      {joinable ? (
        <a href={session.joinUrl || "#"} target="_blank" rel="noreferrer" className="rounded-lg px-4 py-2 text-sm font-semibold text-[#0A0F2C]" style={{ background: "#16A34A" }}>
          Join Class
        </a>
      ) : (
        <span className="rounded-lg border px-4 py-2 text-xs" style={{ borderColor: accent + "55", color: accent }}>
          Starts in {Math.max(0, Math.round(diffMin))} min
        </span>
      )}
    </li>
  );
}