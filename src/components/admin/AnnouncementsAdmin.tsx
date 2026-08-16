import { useCallback, useEffect, useState } from "react";
import { Megaphone, Trash2 } from "lucide-react";
import api from "@/services/api";
import {
  AdminErrorBanner,
  AdminOutlineButton,
  AdminPageHeader,
  AdminPrimaryButton,
  AdminSuccessBanner,
  adminInputClass,
} from "@/components/admin/admin-shared";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";

type Notification = {
  id: string;
  title: string;
  message: string;
  created_at: string;
};

type AnnouncementForm = {
  title: string;
  message: string;
  academy: string;
};

const EMPTY_FORM: AnnouncementForm = { title: "", message: "", academy: "all" };

export function AnnouncementsAdmin() {
  const [form, setForm] = useState<AnnouncementForm>(EMPTY_FORM);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [listLoading, setListLoading] = useState(true);
  const [listError, setListError] = useState<string | null>(null);
  const [deletingKey, setDeletingKey] = useState<string | null>(null);
  const [confirmDelete, setConfirmDelete] = useState<Notification | null>(null);

  const fetchNotifications = useCallback(async () => {
    setListLoading(true);
    setListError(null);
    try {
      const { data } = await api.get("/notifications/all", { withCredentials: true });
      const items = data?.data?.notifications || [];
      setNotifications(items);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to load notifications.";
      setListError(msg);
      setNotifications([]);
    } finally {
      setListLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchNotifications();
  }, [fetchNotifications]);

  const handleSend = async () => {
    if (!form.title.trim() || !form.message.trim()) return;
    setSending(true);
    setError(null);
    setSuccess(null);
    try {
      const { data } = await api.post(
        "/admin/announcements",
        { title: form.title, message: form.message, academy: form.academy },
        { withCredentials: true }
      );
      const payload = ((data as Record<string, unknown>)?.data ?? data) as Record<string, unknown>;
      const count = Number(payload.recipients ?? payload.count ?? 0);
      const target = form.academy === "all" ? "all students" : `${form.academy} academy students`;
      setSuccess(
        count > 0
          ? `Announcement sent to ${count.toLocaleString()} ${target}`
          : "Announcement sent successfully"
      );
      setForm(EMPTY_FORM);
      await fetchNotifications();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to send announcement.";
      setError(msg);
    } finally {
      setSending(false);
    }
  };

  const handleDelete = async (n: Notification) => {
    const key = `${n.title}|||${n.message}`;
    setDeletingKey(key);
    try {
      await api.delete("/notifications/announcement", {
        data: { title: n.title, message: n.message },
        withCredentials: true,
      });
      setNotifications((prev) =>
        prev.filter((x) => !(x.title === n.title && x.message === n.message))
      );
      setConfirmDelete(null);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to delete announcement.";
      setListError(msg);
    } finally {
      setDeletingKey(null);
    }
  };

  return (
    <div className="space-y-10">
      <AdminPageHeader
        title="Announcements"
        description="Send platform-wide notifications to all students or a specific academy."
      />

      {/* Send announcement form */}
      <section className="rounded-xl border border-white/5 bg-white/[0.02] p-6">
        <div className="mb-4 flex items-center gap-2">
          <Megaphone className="h-5 w-5" style={{ color: "#C9A84C" }} />
          <h2 className="text-lg font-semibold">Send Announcement</h2>
        </div>

        {error && <div className="mb-4"><AdminErrorBanner message={error} /></div>}
        {success && <div className="mb-4"><AdminSuccessBanner message={success} /></div>}

        <div className="space-y-4">
          <div>
            <label className="mb-1.5 block text-sm text-white/70">Send To</label>
            <select
              value={form.academy}
              onChange={(e) => setForm((f) => ({ ...f, academy: e.target.value }))}
              className={adminInputClass}
            >
              <option value="all">All Students (Both Academies)</option>
              <option value="forex">Forex Academy Students Only</option>
              <option value="tech">Tech Academy Students Only</option>
            </select>
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-white/70">Title</label>
            <Input
              className={adminInputClass}
              value={form.title}
              onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
              placeholder="Announcement title"
            />
          </div>
          <div>
            <label className="mb-1.5 block text-sm text-white/70">Message</label>
            <Textarea
              className={adminInputClass}
              value={form.message}
              onChange={(e) => setForm((f) => ({ ...f, message: e.target.value }))}
              placeholder="Write your announcement message…"
              rows={4}
            />
          </div>
          <div className="flex gap-2">
            <AdminPrimaryButton
              onClick={handleSend}
              loading={sending}
              disabled={!form.title.trim() || form.message.trim().length < 1}
            >
              {form.academy === "all"
                ? "Send to All Students"
                : `Send to ${form.academy === "forex" ? "Forex" : "Tech"} Students`}
            </AdminPrimaryButton>
            {(form.title || form.message) && (
              <AdminOutlineButton onClick={() => setForm(EMPTY_FORM)} disabled={sending}>
                Clear
              </AdminOutlineButton>
            )}
          </div>
        </div>
      </section>

      {/* Sent announcements list */}
      <section>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">Sent Announcements</h2>
          <span className="text-white/40 text-sm">{notifications.length} total</span>
        </div>

        {listError && <AdminErrorBanner message={listError} />}

        {listLoading ? (
          <div className="space-y-3">
            {Array.from({ length: 3 }).map((_, i) => (
              <Skeleton key={i} className="h-20 w-full bg-white/10" />
            ))}
          </div>
        ) : notifications.length === 0 ? (
          <p className="rounded-xl border border-dashed border-white/10 py-10 text-center text-sm text-white/50">
            No announcements sent yet.
          </p>
        ) : (
          <ul className="space-y-3">
            {notifications.map((n) => (
              <li
                key={n.id}
                className="rounded-xl border border-white/5 bg-white/[0.02] p-4 group"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-3 mb-1">
                      <p className="font-medium text-white">{n.title}</p>
                      <span className="shrink-0 text-xs text-white/40">
                        {new Date(n.created_at).toLocaleDateString()}
                      </span>
                    </div>
                    <p className="text-sm text-white/60 line-clamp-2">{n.message}</p>
                  </div>
                  <button
                    onClick={() => setConfirmDelete(n)}
                    className="shrink-0 p-1.5 text-red-400/40 hover:text-red-400 hover:bg-red-400/10 rounded-lg opacity-0 group-hover:opacity-100 transition-all"
                    title="Delete announcement"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </section>

      {/* Confirm Delete Modal */}
      {confirmDelete && (
        <div className="fixed inset-0 bg-black/60 z-50 flex items-center justify-center p-4">
          <div className="bg-[#0D1535] border border-white/10 rounded-2xl p-6 max-w-sm w-full">
            <h3 className="text-white font-bold mb-2">Delete announcement?</h3>
            <p className="text-white font-medium text-sm mb-1">{confirmDelete.title}</p>
            <p className="text-white/50 text-sm mb-6">
              This will remove this notification from all students' notification lists permanently.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setConfirmDelete(null)}
                className="flex-1 py-2.5 rounded-lg border border-white/10 text-white/60 text-sm"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDelete(confirmDelete)}
                disabled={deletingKey === `${confirmDelete.title}|||${confirmDelete.message}`}
                className="flex-1 py-2.5 rounded-lg bg-red-500 text-white font-semibold text-sm disabled:opacity-50"
              >
                {deletingKey === `${confirmDelete.title}|||${confirmDelete.message}`
                  ? "Deleting..."
                  : "Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default AnnouncementsAdmin;
