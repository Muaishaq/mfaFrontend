import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";

type Notif = { id: string; title: string; message: string; created_at: string; is_read?: boolean };

export const Route = createFileRoute("/dashboard/notifications")({
  head: () => ({ meta: [{ title: "Notifications — TECH MFA" }] }),
  component: NotificationsPage,
});

function NotificationsPage() {
  const { user } = useAuth();
  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";
  const [data, setData] = useState<Notif[] | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    api
      .get("/notifications")
      .then((r) => {
        const items = r.data?.data?.notifications || r.data?.notifications || [];
        setData(Array.isArray(items) ? items : []);
      })
      .catch((e) => setError(e?.response?.data?.message || "Could not load notifications"));
  }, []);

  const markAllRead = async () => {
    if (!data) return;
    try {
      await api.patch("/notifications/read-all");
      setData(data.map((n) => ({ ...n, is_read: true })));
    } catch (e) {
      console.error("Failed to mark all as read", e);
    }
  };

  const markAsRead = async (id: string) => {
    if (!data) return;
    try {
      await api.patch(`/notifications/${id}/read`);
      setData(data.map((n) => (n.id === id ? { ...n, is_read: true } : n)));
    } catch (e) {
      console.error("Failed to mark as read", e);
    }
  };

  if (error) return <p className="text-sm text-red-400 p-4">{error}</p>;

  return (
    <div className="max-w-2xl">
      <div className="mb-6 flex items-center justify-between">
        <h1 className="text-2xl font-semibold text-white">Notifications</h1>
        <button
          onClick={markAllRead}
          className="rounded-lg border border-white/10 px-3 py-1.5 text-xs text-white/70 hover:bg-white/5"
        >
          Mark all as read
        </button>
      </div>

      {!data ? (
        <div className="space-y-2">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-16 animate-pulse rounded-lg bg-white/5" />
          ))}
        </div>
      ) : data.length === 0 ? (
        <p className="rounded-xl border border-dashed border-white/10 p-8 text-center text-sm text-white/50">
          No notifications yet.
        </p>
      ) : (
        <ul className="space-y-2">
          {data.map((n) => (
            <li
              key={n.id}
              onClick={() => !n.is_read && markAsRead(n.id)}
              className={`flex items-start gap-3 rounded-lg border border-white/5 bg-white/[0.02] p-4 cursor-pointer transition-colors ${!n.is_read ? 'hover:bg-white/[0.05]' : ''}`}
            >
              <span
                className="mt-1.5 h-2 w-2 shrink-0 rounded-full"
                style={{ background: n.is_read ? "transparent" : accent }}
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center justify-between gap-3">
                  <p className="font-medium text-white">{n.title}</p>
                  <span className="shrink-0 text-xs text-white/40">
                    {new Date(n.created_at).toLocaleDateString()}
                  </span>
                </div>
                <p className="mt-1 text-sm text-white/60">{n.message}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
