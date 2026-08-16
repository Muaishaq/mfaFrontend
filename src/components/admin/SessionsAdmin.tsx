import { useCallback, useEffect, useMemo, useState } from "react";
import { ExternalLink, Pencil, Plus, Trash2, Video } from "lucide-react";
import api from "@/services/api";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import {
  AdminErrorBanner,
  AdminOutlineButton,
  AdminPageHeader,
  AdminPrimaryButton,
  AdminTableSkeleton,
  adminInputClass,
  adminModalClass,
  extractList,
} from "@/components/admin/admin-shared";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type LinkType = "course" | "batch";

type Session = {
  id: string;
  title: string;
  course_batch_name: string;
  scheduled_at: string;
  duration_mins: number;
  jitsi_room: string;
  recording_url: string;
  course_id?: string;
  batch_id?: string;
};

type SessionForm = {
  title: string;
  link_type: LinkType;
  link_id: string;
  scheduled_date: string;
  scheduled_time: string;
  duration_mins: number;
};

type SelectOption = { id: string; label: string };

const EMPTY_FORM: SessionForm = {
  title: "",
  link_type: "course",
  link_id: "",
  scheduled_date: "",
  scheduled_time: "10:00",
  duration_mins: 60,
};

/** Normalize a raw session object from the API. */
function normalizeSession(raw: Record<string, unknown>): Session {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    title: String(raw.title ?? "Untitled"),
    course_batch_name: String(
      raw.course_batch_name ??
        raw.courseBatchName ??
        raw.course_name ??
        raw.batch_name ??
        raw.course ??
        raw.batch ??
        "—",
    ),
    scheduled_at: String(raw.scheduled_at ?? raw.scheduledAt ?? raw.starts_at ?? raw.startsAt ?? ""),
    duration_mins: Number(raw.duration_mins ?? raw.durationMins ?? raw.duration_min ?? 60),
    jitsi_room: String(raw.jitsi_room ?? raw.jitsiRoom ?? raw.room ?? ""),
    recording_url: String(raw.recording_url ?? raw.recordingUrl ?? ""),
    course_id: raw.course_id ?? raw.courseId ? String(raw.course_id ?? raw.courseId) : undefined,
    batch_id: raw.batch_id ?? raw.batchId ? String(raw.batch_id ?? raw.batchId) : undefined,
  };
}

/** Combine date and time inputs into an ISO scheduled_at string. */
function combineDateTime(date: string, time: string): string {
  if (!date || !time) return "";
  return new Date(`${date}T${time}`).toISOString();
}

/** Split date/time from an ISO or datetime string for form fields. */
function splitDateTime(iso: string): { date: string; time: string } {
  if (!iso) return { date: "", time: "10:00" };
  const d = new Date(iso);
  if (isNaN(d.getTime())) return { date: "", time: "10:00" };
  const date = d.toISOString().slice(0, 10);
  const time = d.toTimeString().slice(0, 5);
  return { date, time };
}

/** Format scheduled date/time for table display. */
function formatScheduled(iso: string) {
  const d = new Date(iso);
  return isNaN(d.getTime()) ? "—" : d.toLocaleString();
}

/** Build POST/PUT payload for session create/update. */
function toSessionPayload(form: SessionForm) {
  const scheduled_at = combineDateTime(form.scheduled_date, form.scheduled_time);
  const payload: Record<string, unknown> = {
    title: form.title,
    scheduled_at,
    duration_mins: form.duration_mins,
  };
  if (form.link_type === "course") {
    payload.course_id = form.link_id;
  } else {
    payload.batch_id = form.link_id;
  }
  return payload;
}

/** Reusable sessions table for upcoming and past sections. */
function SessionsTable({
  sessions,
  loading,
  emptyMessage,
  onEdit,
  onDelete,
  onAddRecording,
}: {
  sessions: Session[];
  loading: boolean;
  emptyMessage: string;
  onEdit: (s: Session) => void;
  onDelete: (s: Session) => void;
  onAddRecording: (s: Session) => void;
}) {
  return (
    <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
      <Table>
        <TableHeader>
          <TableRow className="border-white/5 hover:bg-transparent">
            <TableHead className="text-white/50">Title</TableHead>
            <TableHead className="text-white/50">Course/Batch</TableHead>
            <TableHead className="text-white/50">Scheduled</TableHead>
            <TableHead className="text-white/50">Duration</TableHead>
            <TableHead className="text-white/50">Jitsi Room</TableHead>
            <TableHead className="text-white/50">Recording</TableHead>
            <TableHead className="text-white/50">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <AdminTableSkeleton rows={4} cols={7} />
          ) : sessions.length === 0 ? (
            <TableRow className="border-white/5">
              <TableCell colSpan={7} className="py-10 text-center text-white/50">
                {emptyMessage}
              </TableCell>
            </TableRow>
          ) : (
            sessions.map((session) => (
              <TableRow key={session.id} className="border-white/5 hover:bg-white/[0.03]">
                <TableCell className="font-medium">{session.title}</TableCell>
                <TableCell className="text-white/70">{session.course_batch_name}</TableCell>
                <TableCell className="text-white/60">{formatScheduled(session.scheduled_at)}</TableCell>
                <TableCell>{session.duration_mins} min</TableCell>
                <TableCell>
                  {session.jitsi_room ? (
                    <a
                      href={`https://meet.jit.si/${session.jitsi_room}`}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs hover:underline"
                      style={{ color: "#C9A84C" }}
                    >
                      Join Room
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <span className="text-xs text-white/40">—</span>
                  )}
                </TableCell>
                <TableCell>
                  {session.recording_url ? (
                    <a
                      href={session.recording_url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs text-emerald-400 hover:underline"
                    >
                      Watch Recording
                      <ExternalLink className="h-3 w-3" />
                    </a>
                  ) : (
                    <AdminOutlineButton
                      className="px-2 py-1 text-xs"
                      onClick={() => onAddRecording(session)}
                    >
                      Add Recording
                    </AdminOutlineButton>
                  )}
                </TableCell>
                <TableCell>
                  <div className="flex flex-wrap gap-1.5">
                    <AdminOutlineButton
                      className="px-2 py-1 text-xs"
                      onClick={() => onEdit(session)}
                    >
                      <Pencil className="h-3 w-3" />
                      Edit
                    </AdminOutlineButton>
                    <AdminOutlineButton
                      className="px-2 py-1 text-xs"
                      onClick={() => onAddRecording(session)}
                    >
                      <Video className="h-3 w-3" />
                      Add Recording
                    </AdminOutlineButton>
                    <AdminOutlineButton
                      className="px-2 py-1 text-xs text-red-400 hover:border-red-400/50"
                      onClick={() => onDelete(session)}
                    >
                      <Trash2 className="h-3 w-3" />
                      Delete
                    </AdminOutlineButton>
                  </div>
                </TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </div>
  );
}

/** Full admin live sessions management page. */
export function SessionsAdmin() {
  const [sessions, setSessions] = useState<Session[]>([]);
  const [courses, setCourses] = useState<SelectOption[]>([]);
  const [batches, setBatches] = useState<SelectOption[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState<Session | null>(null);
  const [form, setForm] = useState<SessionForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  const [recordingSession, setRecordingSession] = useState<Session | null>(null);
  const [recordingUrl, setRecordingUrl] = useState("");
  const [recordingSubmitting, setRecordingSubmitting] = useState(false);

  const [deleteTarget, setDeleteTarget] = useState<Session | null>(null);
  const [deleting, setDeleting] = useState(false);

  /** Fetch all sessions for admin view. */
  const fetchSessions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/sessions/all", { withCredentials: true });
      setSessions(extractList<Record<string, unknown>>(data).map(normalizeSession));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to load sessions.";
      setError(msg);
      setSessions([]);
    } finally {
      setLoading(false);
    }
  }, []);

  /** Fetch courses and batches for link dropdowns. */
  const fetchLinkOptions = useCallback(async () => {
    try {
      const [coursesRes, batchesRes] = await Promise.all([
        api.get("/courses", { withCredentials: true }),
        api.get("/batches", { params: { all: true }, withCredentials: true }),
      ]);
      setCourses(
        extractList<Record<string, unknown>>(coursesRes.data).map((c) => ({
          id: String(c.id ?? c._id ?? ""),
          label: String(c.title ?? c.name ?? "Untitled"),
        })),
      );
      setBatches(
        extractList<Record<string, unknown>>(batchesRes.data).map((b) => ({
          id: String(b.id ?? b._id ?? ""),
          label: String(b.name ?? b.title ?? "Unnamed"),
        })),
      );
    } catch {
      setCourses([]);
      setBatches([]);
    }
  }, []);

  useEffect(() => {
    fetchSessions();
    fetchLinkOptions();
  }, [fetchSessions, fetchLinkOptions]);

  const { upcoming, past } = useMemo(() => {
    const now = Date.now();
    const up: Session[] = [];
    const pa: Session[] = [];
    for (const s of sessions) {
      const t = new Date(s.scheduled_at).getTime();
      if (!isNaN(t) && t < now) pa.push(s);
      else up.push(s);
    }
    up.sort((a, b) => new Date(a.scheduled_at).getTime() - new Date(b.scheduled_at).getTime());
    pa.sort((a, b) => new Date(b.scheduled_at).getTime() - new Date(a.scheduled_at).getTime());
    return { upcoming: up, past: pa };
  }, [sessions]);

  const linkOptions = form.link_type === "course" ? courses : batches;

  const openCreateModal = () => {
    setEditingSession(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEditModal = (session: Session) => {
    const { date, time } = splitDateTime(session.scheduled_at);
    const link_type: LinkType = session.batch_id ? "batch" : "course";
    setEditingSession(session);
    setForm({
      title: session.title,
      link_type,
      link_id: session.batch_id ?? session.course_id ?? "",
      scheduled_date: date,
      scheduled_time: time,
      duration_mins: session.duration_mins,
    });
    setModalOpen(true);
  };

  const openRecordingModal = (session: Session) => {
    setRecordingSession(session);
    setRecordingUrl(session.recording_url);
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    try {
      const payload = toSessionPayload(form);
      if (editingSession) {
        await api.put(`/sessions/${editingSession.id}`, payload, { withCredentials: true });
      } else {
        await api.post("/sessions", payload, { withCredentials: true });
      }
      setModalOpen(false);
      await fetchSessions();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to save session.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  const handleRecordingSubmit = async () => {
    if (!recordingSession) return;
    setRecordingSubmitting(true);
    try {
      await api.patch(
        `/sessions/${recordingSession.id}/recording`,
        { recording_url: recordingUrl },
        { withCredentials: true },
      );
      setRecordingSession(null);
      setRecordingUrl("");
      await fetchSessions();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to save recording.";
      setError(msg);
    } finally {
      setRecordingSubmitting(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/sessions/${deleteTarget.id}`, { withCredentials: true });
      setDeleteTarget(null);
      await fetchSessions();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to delete session.";
      setError(msg);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Live Sessions"
        description="Schedule and manage live class sessions."
        action={
          <AdminPrimaryButton onClick={openCreateModal}>
            <Plus className="h-4 w-4" />
            Add New Session
          </AdminPrimaryButton>
        }
      />

      {error && <AdminErrorBanner message={error} />}

      <section className="space-y-4">
        <h2 className="text-lg font-semibold">Upcoming Sessions</h2>
        <SessionsTable
          sessions={upcoming}
          loading={loading}
          emptyMessage="No upcoming sessions scheduled."
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
          onAddRecording={openRecordingModal}
        />
      </section>

      <section className="space-y-4">
        <h2 className="text-lg font-semibold text-white/80">Past Sessions</h2>
        <SessionsTable
          sessions={past}
          loading={loading}
          emptyMessage="No past sessions yet."
          onEdit={openEditModal}
          onDelete={setDeleteTarget}
          onAddRecording={openRecordingModal}
        />
      </section>

      {/* Create / Edit modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className={adminModalClass}>
          <DialogHeader>
            <DialogTitle>{editingSession ? "Edit Session" : "Add New Session"}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm text-white/70">Title</label>
              <Input
                className={adminInputClass}
                value={form.title}
                onChange={(e) => setForm((f) => ({ ...f, title: e.target.value }))}
                placeholder="Session title"
              />
            </div>

            <div>
              <label className="mb-2 block text-sm text-white/70">Link to</label>
              <RadioGroup
                value={form.link_type}
                onValueChange={(v) =>
                  setForm((f) => ({ ...f, link_type: v as LinkType, link_id: "" }))
                }
                className="flex gap-4"
              >
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="course" id="link-course" />
                  <Label htmlFor="link-course" className="text-sm text-white/80">
                    Course
                  </Label>
                </div>
                <div className="flex items-center gap-2">
                  <RadioGroupItem value="batch" id="link-batch" />
                  <Label htmlFor="link-batch" className="text-sm text-white/80">
                    Batch
                  </Label>
                </div>
              </RadioGroup>
              <Select
                value={form.link_id}
                onValueChange={(v) => setForm((f) => ({ ...f, link_id: v }))}
              >
                <SelectTrigger className={cn(adminInputClass, "mt-2")}>
                  <SelectValue placeholder={`Select a ${form.link_type}`} />
                </SelectTrigger>
                <SelectContent>
                  {linkOptions.map((opt) => (
                    <SelectItem key={opt.id} value={opt.id}>
                      {opt.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1.5 block text-sm text-white/70">Scheduled Date</label>
                <Input
                  className={adminInputClass}
                  type="date"
                  value={form.scheduled_date}
                  onChange={(e) => setForm((f) => ({ ...f, scheduled_date: e.target.value }))}
                />
              </div>
              <div>
                <label className="mb-1.5 block text-sm text-white/70">Scheduled Time</label>
                <Input
                  className={adminInputClass}
                  type="time"
                  value={form.scheduled_time}
                  onChange={(e) => setForm((f) => ({ ...f, scheduled_time: e.target.value }))}
                />
              </div>
            </div>

            <div>
              <label className="mb-1.5 block text-sm text-white/70">Duration (minutes)</label>
              <Input
                className={adminInputClass}
                type="number"
                min={1}
                value={form.duration_mins}
                onChange={(e) => setForm((f) => ({ ...f, duration_mins: Number(e.target.value) }))}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <AdminOutlineButton onClick={() => setModalOpen(false)}>Cancel</AdminOutlineButton>
            <AdminPrimaryButton
              onClick={handleSubmit}
              loading={submitting}
              disabled={!form.title.trim() || !form.link_id || !form.scheduled_date}
            >
              {editingSession ? "Save Changes" : "Create Session"}
            </AdminPrimaryButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Add recording modal */}
      <Dialog
        open={!!recordingSession}
        onOpenChange={(open) => {
          if (!open) {
            setRecordingSession(null);
            setRecordingUrl("");
          }
        }}
      >
        <DialogContent className={cn(adminModalClass, "sm:max-w-md")}>
          <DialogHeader>
            <DialogTitle>Add Recording</DialogTitle>
          </DialogHeader>
          <div>
            <label className="mb-1.5 block text-sm text-white/70">Recording URL</label>
            <Input
              className={adminInputClass}
              value={recordingUrl}
              onChange={(e) => setRecordingUrl(e.target.value)}
              placeholder="https://..."
            />
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <AdminOutlineButton onClick={() => setRecordingSession(null)}>Cancel</AdminOutlineButton>
            <AdminPrimaryButton
              onClick={handleRecordingSubmit}
              loading={recordingSubmitting}
              disabled={!recordingUrl.trim()}
            >
              Save Recording
            </AdminPrimaryButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete confirmation */}
      <AdminConfirmDialog
        open={!!deleteTarget}
        onOpenChange={(open) => !open && setDeleteTarget(null)}
        title="Delete Session"
        description={`Are you sure you want to delete "${deleteTarget?.title}"? This action cannot be undone.`}
        confirmLabel="Delete"
        onConfirm={handleDelete}
        loading={deleting}
        destructive
      />
    </div>
  );
}

export default SessionsAdmin;
