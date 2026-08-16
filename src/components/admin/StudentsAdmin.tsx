import { useCallback, useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Eye, Loader2, Search } from "lucide-react";
import api from "@/services/api";
import { AdminConfirmDialog } from "@/components/admin/AdminConfirmDialog";
import {
  AcademyBadge,
  AdminErrorBanner,
  AdminOutlineButton,
  AdminPageHeader,
  AdminTableSkeleton,
  StatusBadge,
  adminInputClass,
  adminSheetClass,
  extractList,
  formatNaira,
} from "@/components/admin/admin-shared";
import { Input } from "@/components/ui/input";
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

const PAGE_SIZE = 20;

type Student = {
  id: string;
  full_name: string;
  email: string;
  academy: string;
  enrollments_count: number;
  joined_date: string;
  suspended: boolean;
};

type StudentDetail = {
  id: string;
  full_name: string;
  email: string;
  academy: string;
  phone?: string;
  bio?: string;
  joined_date: string;
  suspended: boolean;
  enrollments: { course: string; batch?: string; status: string; date: string }[];
  payments: { course: string; amount: number; status: string; date: string }[];
};

/** Normalize a student list item from the API. */
function normalizeStudent(raw: Record<string, unknown>): Student {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    full_name: String(raw.full_name ?? raw.fullName ?? raw.name ?? "—"),
    email: String(raw.email ?? "—"),
    academy: String(raw.academy ?? "forex"),
    enrollments_count: Number(
      raw.enrollments_count ?? raw.enrollmentsCount ?? raw.enrollment_count ?? 0,
    ),
    joined_date: String(
      raw.joined_date ?? raw.joinedDate ?? raw.created_at ?? raw.createdAt ?? "—",
    ),
    suspended: Boolean(raw.suspended ?? raw.is_suspended ?? raw.isSuspended ?? false),
  };
}

/** Normalize full student profile from the detail API. */
function normalizeStudentDetail(raw: Record<string, unknown>): StudentDetail {
  const base = normalizeStudent(raw);
  const enrollments = (raw.enrollments ?? []) as Record<string, unknown>[];
  const payments = (raw.payments ?? raw.payment_history ?? []) as Record<string, unknown>[];

  return {
    ...base,
    phone: raw.phone ? String(raw.phone) : undefined,
    bio: raw.bio ? String(raw.bio) : undefined,
    enrollments: enrollments.map((e) => ({
      course: String(e.course ?? e.course_name ?? e.title ?? "—"),
      batch: e.batch ? String(e.batch) : undefined,
      status: String(e.status ?? "—"),
      date: String(e.date ?? e.created_at ?? e.createdAt ?? "—"),
    })),
    payments: payments.map((p) => ({
      course: String(p.course ?? p.course_name ?? "—"),
      amount: Number(p.amount ?? 0),
      status: String(p.status ?? "—"),
      date: String(p.date ?? p.created_at ?? p.createdAt ?? "—"),
    })),
  };
}

/** Full admin students management page. */
export function StudentsAdmin() {
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  // View profile side panel
  const [viewStudent, setViewStudent] = useState<Student | null>(null);
  const [studentDetail, setStudentDetail] = useState<StudentDetail | null>(null);
  const [detailLoading, setDetailLoading] = useState(false);

  // Suspend confirmation
  const [suspendTarget, setSuspendTarget] = useState<Student | null>(null);
  const [suspending, setSuspending] = useState(false);

  // Debounce search input before hitting the API.
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 400);
    return () => clearTimeout(timer);
  }, [search]);

  /** Fetch paginated student list with optional search filter. */
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/admin/students", {
        params: {
          search: debouncedSearch || undefined,
          page,
          limit: PAGE_SIZE,
        },
        withCredentials: true,
      });
      const list = extractList<Record<string, unknown>>(data).map(normalizeStudent);
      setStudents(list);

      // Extract pagination metadata from common response shapes.
      const obj = (data ?? {}) as Record<string, unknown>;
      const inner = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<
        string,
        unknown
      >;
      const total = Number(inner.total ?? inner.totalCount ?? inner.count ?? list.length);
      setTotalPages(Math.max(1, Math.ceil(total / PAGE_SIZE)));
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to load students.";
      setError(msg);
      setStudents([]);
    } finally {
      setLoading(false);
    }
  }, [debouncedSearch, page]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

  /** Fetch full student profile for the side panel. */
  const openStudentDetail = async (student: Student) => {
    setViewStudent(student);
    setDetailLoading(true);
    try {
      const { data } = await api.get(`/admin/students/${student.id}`, {
        withCredentials: true,
      });
      const payload = ((data as Record<string, unknown>)?.data ?? data) as Record<string, unknown>;
      setStudentDetail(normalizeStudentDetail(payload));
    } catch {
      // Fall back to list data if detail endpoint is unavailable.
      setStudentDetail({
        ...student,
        enrollments: [],
        payments: [],
      });
    } finally {
      setDetailLoading(false);
    }
  };

  /** Suspend or unsuspend a student after confirmation. */
  const handleSuspend = async () => {
    if (!suspendTarget) return;
    setSuspending(true);
    const shouldSuspend = !suspendTarget.suspended;
    try {
      await api.patch(
        `/admin/students/${suspendTarget.id}/suspend`,
        { suspend: shouldSuspend },
        { withCredentials: true },
      );
      setSuspendTarget(null);
      await fetchStudents();
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to update student status.";
      setError(msg);
    } finally {
      setSuspending(false);
    }
  };

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Students"
        description="Search, view, and manage enrolled students."
      />

      {/* Search input */}
      <div className="relative max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-white/40" />
        <Input
          className={cn(adminInputClass, "pl-9")}
          placeholder="Search by name or email…"
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />
      </div>

      {error && <AdminErrorBanner message={error} />}

      <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-white/50">Full Name</TableHead>
              <TableHead className="text-white/50">Email</TableHead>
              <TableHead className="text-white/50">Academy</TableHead>
              <TableHead className="text-white/50">Enrollments</TableHead>
              <TableHead className="text-white/50">Joined Date</TableHead>
              <TableHead className="text-white/50">Actions</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <AdminTableSkeleton rows={5} cols={6} />
            ) : students.length === 0 ? (
              <TableRow className="border-white/5">
                <TableCell colSpan={6} className="py-12 text-center text-white/50">
                  No students found.
                </TableCell>
              </TableRow>
            ) : (
              students.map((student) => (
                <TableRow key={student.id} className="border-white/5 hover:bg-white/[0.03]">
                  <TableCell className="font-medium">
                    <span className="flex items-center gap-2">
                      {student.full_name}
                      {student.suspended && (
                        <span className="rounded-full bg-red-500/20 px-2 py-0.5 text-[10px] font-bold uppercase text-red-400">
                          Suspended
                        </span>
                      )}
                    </span>
                  </TableCell>
                  <TableCell className="text-white/70">{student.email}</TableCell>
                  <TableCell>
                    <AcademyBadge academy={student.academy} />
                  </TableCell>
                  <TableCell>{student.enrollments_count}</TableCell>
                  <TableCell className="text-white/60">{student.joined_date}</TableCell>
                  <TableCell>
                    <div className="flex flex-wrap gap-1.5">
                      <AdminOutlineButton
                        className="px-2 py-1 text-xs"
                        onClick={() => openStudentDetail(student)}
                      >
                        <Eye className="h-3 w-3" />
                        View
                      </AdminOutlineButton>
                      <AdminOutlineButton
                        className={cn(
                          "px-2 py-1 text-xs",
                          student.suspended
                            ? "text-emerald-400 hover:border-emerald-400/50"
                            : "text-red-400 hover:border-red-400/50",
                        )}
                        onClick={() => setSuspendTarget(student)}
                      >
                        {student.suspended ? "Unsuspend" : "Suspend"}
                      </AdminOutlineButton>
                    </div>
                  </TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>

      {/* Pagination controls */}
      <div className="flex items-center justify-between">
        <p className="text-sm text-white/50">
          Page {page} of {totalPages}
        </p>
        <div className="flex gap-2">
          <AdminOutlineButton
            disabled={page <= 1 || loading}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            <ChevronLeft className="h-4 w-4" />
            Previous
          </AdminOutlineButton>
          <AdminOutlineButton
            disabled={page >= totalPages || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
            <ChevronRight className="h-4 w-4" />
          </AdminOutlineButton>
        </div>
      </div>

      {/* Student profile side panel */}
      <Sheet open={!!viewStudent} onOpenChange={(open) => !open && setViewStudent(null)}>
        <SheetContent className={cn(adminSheetClass, "sm:max-w-lg")}>
          <SheetHeader>
            <SheetTitle>Student Profile</SheetTitle>
          </SheetHeader>
          {detailLoading ? (
            <div className="mt-6 space-y-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Skeleton key={i} className="h-16 w-full bg-white/10" />
              ))}
            </div>
          ) : studentDetail ? (
            <div className="mt-6 space-y-6">
              {/* Profile info */}
              <div className="rounded-xl border border-white/5 bg-white/[0.02] p-4">
                <p className="text-lg font-semibold">{studentDetail.full_name}</p>
                <p className="text-sm text-white/60">{studentDetail.email}</p>
                <div className="mt-2 flex items-center gap-2">
                  <AcademyBadge academy={studentDetail.academy} />
                  {studentDetail.suspended && <StatusBadge status="suspended" />}
                </div>
                {studentDetail.phone && (
                  <p className="mt-2 text-sm text-white/50">Phone: {studentDetail.phone}</p>
                )}
                {studentDetail.bio && (
                  <p className="mt-2 text-sm text-white/50">{studentDetail.bio}</p>
                )}
                <p className="mt-2 text-xs text-white/40">Joined: {studentDetail.joined_date}</p>
              </div>

              {/* Enrollments list */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/50">
                  Enrollments
                </h3>
                {studentDetail.enrollments.length === 0 ? (
                  <p className="text-sm text-white/40">No enrollments.</p>
                ) : (
                  <ul className="space-y-2">
                    {studentDetail.enrollments.map((e, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-white/5 bg-white/[0.02] p-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{e.course}</p>
                          <StatusBadge status={e.status} />
                        </div>
                        {e.batch && <p className="text-xs text-white/50">Batch: {e.batch}</p>}
                        <p className="text-xs text-white/40">{e.date}</p>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Payment history */}
              <div>
                <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-white/50">
                  Payment History
                </h3>
                {studentDetail.payments.length === 0 ? (
                  <p className="text-sm text-white/40">No payments.</p>
                ) : (
                  <ul className="space-y-2">
                    {studentDetail.payments.map((p, i) => (
                      <li
                        key={i}
                        className="rounded-lg border border-white/5 bg-white/[0.02] p-3"
                      >
                        <div className="flex items-center justify-between">
                          <p className="font-medium">{p.course}</p>
                          <p>{formatNaira(p.amount)}</p>
                        </div>
                        <div className="mt-1 flex items-center justify-between">
                          <StatusBadge status={p.status} />
                          <p className="text-xs text-white/40">{p.date}</p>
                        </div>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </div>
          ) : null}
        </SheetContent>
      </Sheet>

      {/* Suspend / unsuspend confirmation */}
      <AdminConfirmDialog
        open={!!suspendTarget}
        onOpenChange={(open) => !open && setSuspendTarget(null)}
        title={suspendTarget?.suspended ? "Unsuspend Student" : "Suspend Student"}
        description={
          suspendTarget?.suspended
            ? `Are you sure you want to unsuspend ${suspendTarget?.full_name}? They will regain access to the platform.`
            : `Are you sure you want to suspend ${suspendTarget?.full_name}? They will lose access to the platform.`
        }
        confirmLabel={suspendTarget?.suspended ? "Unsuspend" : "Suspend"}
        onConfirm={handleSuspend}
        loading={suspending}
        destructive={!suspendTarget?.suspended}
      />
    </div>
  );
}

export default StudentsAdmin;
