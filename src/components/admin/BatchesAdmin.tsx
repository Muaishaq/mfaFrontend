import { useCallback, useEffect, useState } from "react";
import { Loader2, Plus, Users } from "lucide-react";
import api from "@/services/api";
import {
  AcademyBadge,
  AdminErrorBanner,
  AdminOutlineButton,
  AdminPageHeader,
  AdminPrimaryButton,
  AdminTableSkeleton,
  StatusBadge,
  adminInputClass,
  adminModalClass,
  adminSheetClass,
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

type Academy = "forex" | "tech";
type BatchStatus = "open" | "closed" | "completed";

export type Batch = {
  id: string;
  name: string;
  academy: Academy;
  status: BatchStatus;
  max_students: number;
  enrolled_count: number;
};

type BatchEnrollment = {
  id: string;
  student_name: string;
  email: string;
  form_answers: string;
  status: string;
};

type BatchForm = {
  name: string;
  academy: Academy;
  max_students: number;
};

const EMPTY_FORM: BatchForm = { name: "", academy: "forex", max_students: 30 };

/** Normalize a raw batch object from the API. */
function normalizeBatch(raw: Record<string, unknown>): Batch {
  const status = String(raw.status ?? "closed").toLowerCase() as BatchStatus;
  return {
    id: String(raw.id ?? raw._id ?? ""),
    name: String(raw.name ?? raw.title ?? "Unnamed"),
    academy: (String(raw.academy ?? "forex").toLowerCase() === "tech" ? "tech" : "forex") as Academy,
    status: ["open", "closed", "completed"].includes(status) ? status : "closed",
    max_students: Number(raw.max_students ?? raw.maxStudents ?? 0),
    enrolled_count: Number(
      raw.enrolled_count ?? raw.enrolledCount ?? raw.enrollment_count ?? raw.enrollments_count ?? 0,
    ),
  };
}

/** Normalize a batch enrollment application from the API. */
function normalizeEnrollment(raw: Record<string, unknown>): BatchEnrollment {
  const answers = raw.form_answers ?? raw.formAnswers ?? raw.answers;
  let formAnswers = "";
  if (typeof answers === "string") {
    formAnswers = answers;
  } else if (answers && typeof answers === "object") {
    formAnswers = Object.entries(answers as Record<string, unknown>)
      .map(([k, v]) => `${k}: ${v}`)
      .join("\n");
  }

  return {
    id: String(raw.id ?? raw._id ?? ""),
    student_name: String(
      raw.student_name ?? raw.studentName ?? raw.name ?? raw.full_name ?? "—",
    ),
    email: String(raw.email ?? raw.student_email ?? "—"),
    form_answers: formAnswers || "—",
    status: String(raw.status ?? "pending"),
  };
}

/** Batch status badge with open/closed/completed colors. */
function BatchStatusBadge({ status }: { status: BatchStatus }) {
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        status === "open" && "bg-emerald-500/20 text-emerald-400",
        status === "closed" && "bg-red-500/20 text-red-400",
        status === "completed" && "bg-white/10 text-white/50",
      )}
    >
      {status}
    </span>
  );
}

/** Full admin batches management page. */
export function BatchesAdmin() {
  const [batches, setBatches] = useState<Batch[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // Create batch modal
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState<BatchForm>(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  // Enrollment side panel
  const [enrollmentBatch, setEnrollmentBatch] = useState<Batch | null>(null);
  const [enrollments, setEnrollments] = useState<BatchEnrollment[]>([]);
  const [enrollmentsLoading, setEnrollmentsLoading] = useState(false);

  /** Fetch all batches including closed/completed. */
  const fetchBatches = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/batches", {
        params: { all: true },
        withCredentials: true,
      });
      setBatches(extractList<Record<string, unknown>>(data).map(normalizeBatch));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to load batches.";
      setError(msg);
      setBatches([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchBatches();
  }, [fetchBatches]);

  /** Fetch enrollments for the selected batch. */
  const fetchEnrollments = useCallback(async (batchId: string) => {
    setEnrollmentsLoading(true);
    try {
      const { data } = await api.get(`/batches/${batchId}/enrollments`, {
        withCredentials: true,
      });
      setEnrollments(extractList<Record<string, unknown>>(data).map(normalizeEnrollment));
    } catch {
      setEnrollments([]);
    } finally {
      setEnrollmentsLoading(false);
    }
  }, []);

  /** Open enrollment panel for a batch. */
  const openEnrollments = (batch: Batch) => {
    setEnrollmentBatch(batch);
    fetchEnrollments(batch.id);
  };

  /** Create a new batch. */
  const handleCreate = async () => {
    setSubmitting(true);
    try {
      await api.post(
        "/batches",
        {
          name: form.name,
          academy: form.academy,
          max_students: form.max_students,
        },
        { withCredentials: true },
      );
      setModalOpen(false);
      setForm(EMPTY_FORM);
      await fetchBatches();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to create batch.";
      setError(msg);
    } finally {
      setSubmitting(false);
    }
  };

  /** Update batch registration status (open / closed). */
  const updateStatus = async (batch: Batch, status: "open" | "closed") => {
    setActionLoading(`status-${batch.id}`);
    try {
      await api.patch(
        `/batches/${batch.id}/status`,
        { status },
        { withCredentials: true },
      );
      await fetchBatches();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to update batch status.";
      setError(msg);
    } finally {
      setActionLoading(null);
    }
  };

  /** Approve a student enrollment application. */
  const approveEnrollment = async (enrollmentId: string) => {
    setActionLoading(`approve-${enrollmentId}`);
    try {
      await api.patch(`/batches/enrollments/${enrollmentId}/approve`, null, {
        withCredentials: true,
      });
      if (enrollmentBatch) {
        await fetchEnrollments(enrollmentBatch.id);
        await fetchBatches();
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to approve enrollment.";
      setError(msg);
    } finally {
      setActionLoading(null);
    }
  };

  /** Reject a student enrollment application. */
  const rejectEnrollment = async (enrollmentId: string) => {
    setActionLoading(`reject-${enrollmentId}`);
    try {
      await api.patch(`/batches/enrollments/${enrollmentId}/reject`, null, {
        withCredentials: true,
      });
      if (enrollmentBatch) {
        await fetchEnrollments(enrollmentBatch.id);
        await fetchBatches();
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to reject enrollment.";
      setError(msg);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Batches"
        description="Manage cohort batches, registration windows, and enrollments."
        action={
          <AdminPrimaryButton onClick={() => setModalOpen(true)}>
            <Plus className="h-4 w-4" />
            Add New Batch
          </AdminPrimaryButton>
        }
      />

      {error && <AdminErrorBanner message={error} />}

      <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-white/50">Name</TableHead>
              <TableHead className="text-white/50">Academy</TableHead>
              <TableHead className="text-white/50">Status</TableHead>
              <TableHead className="text-white/50">Max Students</TableHead>
              <TableHead className="text-white/50">Enrolled</TableHead>
              <TableHead className="text-white/50">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <AdminTableSkeleton rows={5} cols={6} />
            ) : batches.length === 0 ? (
              <TableRow className="border-white/5">
                <TableCell colSpan={6} className="py-12 text-center text-white/50">
                  No batches found. Create your first batch to get started.
                </TableCell>
              </TableRow>
            ) : (
              batches.map((batch) => (
                <TableRow key={batch.id} className="border-white/5 hover:bg-white/[0.03]">
                  <TableCell className="font-medium">{batch.name}</TableCell>
                  <TableCell>
                    <AcademyBadge academy={batch.academy} />
                  </TableCell>
                  <TableCell>
                    <BatchStatusBadge status={batch.status} />
                  </TableCell>
                  <TableCell>{batch.max_students}</TableCell>
                  <TableCell>
                    <span className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5 text-white/40" />
                      {batch.enrolled_count}
                    </span>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      {batch.status === "closed" && (
                        <AdminOutlineButton
                          className="px-2 py-1 text-xs"
                          disabled={actionLoading === `status-${batch.id}`}
                          onClick={() => updateStatus(batch, "open")}
                        >
                          {actionLoading === `status-${batch.id}` ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            "Open Registration"
                          )}
                        </AdminOutlineButton>
                      )}
                      {batch.status === "open" && (
                        <AdminOutlineButton
                          className="px-2 py-1 text-xs"
                          disabled={actionLoading === `status-${batch.id}`}
                          onClick={() => updateStatus(batch, "closed")}
                        >
                          {actionLoading === `status-${batch.id}` ? (
                            <Loader2 className="h-3 w-3 animate-spin" />
                          ) : (
                            "Close Registration"
                          )}
                        </AdminOutlineButton>
                      )}
                      <AdminOutlineButton
                        className="px-2 py-1 text-xs"
                        onClick={() => openEnrollments(batch)}
                      >
                        View Enrollments
                      </AdminOutlineButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Create batch modal */}
      <Dialog open={modalOpen} onOpenChange={setModalOpen}>
        <DialogContent className={adminModalClass}>
          <DialogHeader>
            <DialogTitle>Add New Batch</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <label className="mb-1.5 block text-sm text-white/70">Name</label>
              <Input
                className={adminInputClass}
                value={form.name}
                onChange={(e) => setForm((f) => ({ ...f, name: e.target.value }))}
                placeholder="Batch name"
              />
            </div>
            <div>
              <label className="mb-1.5 block text-sm text-white/70">Academy</label>
              <Select
                value={form.academy}
                onValueChange={(v) => setForm((f) => ({ ...f, academy: v as Academy }))}
              >
                <SelectTrigger className={adminInputClass}>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="forex">Forex</SelectItem>
                  <SelectItem value="tech">Tech</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label className="mb-1.5 block text-sm text-white/70">Max Students</label>
              <Input
                className={adminInputClass}
                type="number"
                min={1}
                value={form.max_students}
                onChange={(e) => setForm((f) => ({ ...f, max_students: Number(e.target.value) }))}
              />
            </div>
          </div>
          <DialogFooter className="gap-2 sm:gap-0">
            <AdminOutlineButton onClick={() => setModalOpen(false)}>Cancel</AdminOutlineButton>
            <AdminPrimaryButton
              onClick={handleCreate}
              loading={submitting}
              disabled={!form.name.trim()}
            >
              Create Batch
            </AdminPrimaryButton>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Enrollment side panel */}
      <Sheet open={!!enrollmentBatch} onOpenChange={(open) => !open && setEnrollmentBatch(null)}>
        <SheetContent className={adminSheetClass}>
          <SheetHeader>
            <SheetTitle>Enrollments — {enrollmentBatch?.name}</SheetTitle>
          </SheetHeader>
          <div className="mt-6 space-y-4">
            {enrollmentsLoading ? (
              Array.from({ length: 3 }).map((_, i) => (
                <Skeleton key={i} className="h-24 w-full bg-white/10" />
              ))
            ) : enrollments.length === 0 ? (
              <p className="text-center text-sm text-white/50">No enrollment applications yet.</p>
            ) : (
              enrollments.map((enrollment) => (
                <div
                  key={enrollment.id}
                  className="rounded-xl border border-white/5 bg-white/[0.02] p-4"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-medium">{enrollment.student_name}</p>
                      <p className="text-sm text-white/60">{enrollment.email}</p>
                    </div>
                    <StatusBadge status={enrollment.status} />
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-xs text-white/50">
                    {enrollment.form_answers}
                  </p>
                  {["pending", "awaiting", "processing"].includes(
                    enrollment.status.toLowerCase(),
                  ) && (
                    <div className="mt-3 flex gap-2">
                      <AdminPrimaryButton
                        className="px-3 py-1 text-xs"
                        loading={actionLoading === `approve-${enrollment.id}`}
                        onClick={() => approveEnrollment(enrollment.id)}
                      >
                        Approve
                      </AdminPrimaryButton>
                      <AdminOutlineButton
                        className="px-3 py-1 text-xs text-red-400"
                        disabled={actionLoading === `reject-${enrollment.id}`}
                        onClick={() => rejectEnrollment(enrollment.id)}
                      >
                        {actionLoading === `reject-${enrollment.id}` ? (
                          <Loader2 className="h-3 w-3 animate-spin" />
                        ) : (
                          "Reject"
                        )}
                      </AdminOutlineButton>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </SheetContent>
      </Sheet>
    </div>
  );
}

export default BatchesAdmin;
