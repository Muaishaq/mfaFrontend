import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { Users, BookOpen, Wallet, Layers } from "lucide-react";
import api from "@/services/api";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

const ADMIN_ACCENT = "#C9A84C";

type EnrollmentRow = {
  studentName: string;
  courseBatch: string;
  status: string;
  date: string;
};

type PaymentRow = {
  studentName: string;
  course: string;
  amount: number;
  status: string;
  date: string;
};

type AdminDashboardStats = {
  totalStudents: number;
  totalCourses: number;
  totalRevenue: number;
  openBatches: number;
  recentEnrollments: EnrollmentRow[];
  recentPayments: PaymentRow[];
};

export const Route = createFileRoute("/admin/")({
  head: () => ({ meta: [{ title: "Admin Overview — TECH MFA" }] }),
  component: AdminOverviewPage,
});

/** Format Naira amounts as ₦XX,XXX */
function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

/** Normalize API payloads that may use snake_case or nested `data`. */
function normalizeStats(raw: Record<string, unknown>): AdminDashboardStats {
  // Handle nested structure: data.stats contains the actual stats
  const statsData = (raw.stats ?? raw.data?.stats ?? raw) as Record<string, unknown>;
  
  const enrollments = (raw.recentEnrollments ?? raw.recent_enrollments ?? raw.data?.recentEnrollments ?? raw.data?.recent_enrollments ?? []) as Record<
    string,
    unknown
  >[];
  const payments = (raw.recentPayments ?? raw.recent_payments ?? raw.data?.recentPayments ?? raw.data?.recent_payments ?? []) as Record<string, unknown>[];

  return {
    totalStudents: Number(statsData.totalStudents ?? statsData.total_students ?? 0),
    totalCourses: Number(statsData.totalCourses ?? statsData.total_courses ?? 0),
    totalRevenue: Number(statsData.totalRevenue ?? statsData.total_revenue ?? 0),
    openBatches: Number(statsData.openBatches ?? statsData.open_batches ?? 0),
    recentEnrollments: enrollments.map((row) => ({
      studentName: String(row.student?.full_name ?? row.studentName ?? row.student_name ?? "—"),
      courseBatch: String(
        row.course?.title ?? row.batch?.name ?? row.courseBatch ?? row.course_batch ?? row.course ?? row.batch ?? "—",
      ),
      status: String(row.status ?? "pending"),
      date: String(row.enrolled_at ?? row.date ?? row.createdAt ?? row.created_at ?? "—"),
    })),
    recentPayments: payments.map((row) => ({
      studentName: String(row.student?.full_name ?? row.studentName ?? row.student_name ?? "—"),
      course: String(row.course?.title ?? row.course ?? row.course_name ?? "—"),
      amount: Number(row.amount ?? 0),
      status: String(row.status ?? "pending"),
      date: String(row.paid_at ?? row.date ?? row.createdAt ?? row.created_at ?? "—"),
    })),
  };
}

/** Status badge with color coding for enrollment/payment states. */
function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const isSuccess = ["active", "completed", "paid", "success", "approved"].includes(normalized);
  const isPending = ["pending", "processing", "awaiting"].includes(normalized);
  const isFailed = ["failed", "cancelled", "canceled", "rejected"].includes(normalized);

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        isSuccess && "bg-emerald-500/20 text-emerald-400",
        isPending && "bg-amber-500/20 text-amber-400",
        isFailed && "bg-red-500/20 text-red-400",
        !isSuccess && !isPending && !isFailed && "bg-white/10 text-white/60",
      )}
    >
      {status}
    </span>
  );
}

function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Fetch dashboard stats from the admin API.
  useEffect(() => {
    let cancelled = false;

    api
      .get("/admin/dashboard-stats", { withCredentials: true })
      .then((res) => {
        if (cancelled) return;
        const payload = (res.data?.data ?? res.data ?? {}) as Record<string, unknown>;
        setStats(normalizeStats(payload));
        setError(null);
      })
      .catch((err) => {
        if (cancelled) return;
        setStats(null);
        setError(err?.response?.data?.message || "Failed to load dashboard stats.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  const statCards = [
    { label: "Total Students", value: stats?.totalStudents ?? 0, icon: Users },
    { label: "Total Courses", value: stats?.totalCourses ?? 0, icon: BookOpen },
    {
      label: "Total Revenue",
      value: stats ? formatNaira(stats.totalRevenue) : "₦0",
      icon: Wallet,
    },
    { label: "Open Batches", value: stats?.openBatches ?? 0, icon: Layers },
  ];

  return (
    <div className="space-y-10">
      {/* Page header */}
      <section>
        <p className="text-xs uppercase tracking-[0.2em]" style={{ color: ADMIN_ACCENT }}>
          Admin Panel
        </p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">Overview</h1>
        <p className="mt-2 text-sm text-white/60">Platform metrics and recent activity.</p>
      </section>

      {/* Error state */}
      {error && (
        <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {error}
        </div>
      )}

      {/* Stat cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((card) => (
          <div
            key={card.label}
            className="rounded-2xl border border-white/5 bg-white/[0.02] p-5"
          >
            <div className="flex items-center justify-between">
              <p className="text-xs uppercase tracking-wider text-white/50">{card.label}</p>
              <card.icon className="h-4 w-4" style={{ color: ADMIN_ACCENT }} />
            </div>
            {loading ? (
              <Skeleton className="mt-3 h-9 w-24 bg-white/10" />
            ) : (
              <p className="mt-3 text-3xl font-bold">{card.value}</p>
            )}
          </div>
        ))}
      </section>

      {/* Recent enrollments table */}
      <section>
        <h2 className="text-lg font-semibold">Recent Enrollments</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-white/50">Student Name</TableHead>
                <TableHead className="text-white/50">Course/Batch</TableHead>
                <TableHead className="text-white/50">Status</TableHead>
                <TableHead className="text-white/50">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i} className="border-white/5">
                    {Array.from({ length: 4 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full bg-white/10" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : stats?.recentEnrollments?.length ? (
                stats.recentEnrollments.map((row, i) => (
                  <TableRow key={i} className="border-white/5 hover:bg-white/[0.03]">
                    <TableCell className="font-medium">{row.studentName}</TableCell>
                    <TableCell className="text-white/70">{row.courseBatch}</TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="text-white/60">{row.date}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="border-white/5">
                  <TableCell colSpan={4} className="py-8 text-center text-white/50">
                    No recent enrollments.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>

      {/* Recent payments table */}
      <section>
        <h2 className="text-lg font-semibold">Recent Payments</h2>
        <div className="mt-4 overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
          <Table>
            <TableHeader>
              <TableRow className="border-white/5 hover:bg-transparent">
                <TableHead className="text-white/50">Student Name</TableHead>
                <TableHead className="text-white/50">Course</TableHead>
                <TableHead className="text-white/50">Amount</TableHead>
                <TableHead className="text-white/50">Status</TableHead>
                <TableHead className="text-white/50">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {loading ? (
                Array.from({ length: 4 }).map((_, i) => (
                  <TableRow key={i} className="border-white/5">
                    {Array.from({ length: 5 }).map((__, j) => (
                      <TableCell key={j}>
                        <Skeleton className="h-4 w-full bg-white/10" />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : stats?.recentPayments?.length ? (
                stats.recentPayments.map((row, i) => (
                  <TableRow key={i} className="border-white/5 hover:bg-white/[0.03]">
                    <TableCell className="font-medium">{row.studentName}</TableCell>
                    <TableCell className="text-white/70">{row.course}</TableCell>
                    <TableCell>{formatNaira(row.amount)}</TableCell>
                    <TableCell>
                      <StatusBadge status={row.status} />
                    </TableCell>
                    <TableCell className="text-white/60">{row.date}</TableCell>
                  </TableRow>
                ))
              ) : (
                <TableRow className="border-white/5">
                  <TableCell colSpan={5} className="py-8 text-center text-white/50">
                    No recent payments.
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </div>
      </section>
    </div>
  );
}
