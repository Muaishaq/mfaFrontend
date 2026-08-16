import { useCallback, useEffect, useMemo, useState } from "react";
import api from "@/services/api";
import {
  ADMIN_ACCENT,
  AdminErrorBanner,
  AdminPageHeader,
  AdminTableSkeleton,
  TransactionStatusBadge,
  extractList,
  formatNaira,
} from "@/components/admin/admin-shared";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

type TransactionStatus = "all" | "success" | "pending" | "failed";

type Transaction = {
  id: string;
  student_name: string;
  student_email: string;
  course_title: string;
  amount: number;
  status: string;
  date: string;
};

const FILTER_TABS: { key: TransactionStatus; label: string }[] = [
  { key: "all", label: "All" },
  { key: "success", label: "Success" },
  { key: "pending", label: "Pending" },
  { key: "failed", label: "Failed" },
];

/** Normalize a raw transaction object from the API. */
function normalizeTransaction(raw: Record<string, unknown>): Transaction {
  return {
    id: String(raw.id ?? raw._id ?? ""),
    student_name: String(raw.student_name ?? raw.studentName ?? raw.name ?? "—"),
    student_email: String(raw.student_email ?? raw.studentEmail ?? raw.email ?? "—"),
    course_title: String(raw.course_title ?? raw.courseTitle ?? raw.course ?? "—"),
    amount: Number(raw.amount ?? 0),
    status: String(raw.status ?? "pending"),
    date: String(raw.date ?? raw.created_at ?? raw.createdAt ?? "—"),
  };
}

/** Full admin transactions read-only page. */
export function TransactionsAdmin() {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [totalRevenue, setTotalRevenue] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilter, setActiveFilter] = useState<TransactionStatus>("all");

  /** Fetch all transactions and total revenue. */
  const fetchTransactions = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await api.get("/admin/transactions", { withCredentials: true });
      const obj = (data ?? {}) as Record<string, unknown>;
      const inner = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<
        string,
        unknown
      >;
      const list = extractList<Record<string, unknown>>(data).map(normalizeTransaction);
      setTransactions(list);

      const revenue = Number(
        inner.total_revenue ?? inner.totalRevenue ?? inner.revenue ?? NaN,
      );
      if (!isNaN(revenue)) {
        setTotalRevenue(revenue);
      } else {
        setTotalRevenue(
          list
            .filter((t) => t.status.toLowerCase() === "success")
            .reduce((sum, t) => sum + t.amount, 0),
        );
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data?.message ||
        "Failed to load transactions.";
      setError(msg);
      setTransactions([]);
      setTotalRevenue(0);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchTransactions();
  }, [fetchTransactions]);

  const filtered = useMemo(() => {
    if (activeFilter === "all") return transactions;
    return transactions.filter((t) => t.status.toLowerCase() === activeFilter);
  }, [transactions, activeFilter]);

  return (
    <div className="space-y-8">
      <AdminPageHeader
        title="Transactions"
        description="View payment history and revenue across all courses."
      />

      {/* Total revenue banner */}
      <div
        className="rounded-2xl border p-6"
        style={{ borderColor: `${ADMIN_ACCENT}44`, background: `${ADMIN_ACCENT}12` }}
      >
        <p className="text-xs uppercase tracking-wider text-white/50">Total Revenue</p>
        <p className="mt-2 text-3xl font-bold" style={{ color: ADMIN_ACCENT }}>
          {loading ? "—" : formatNaira(totalRevenue)}
        </p>
      </div>

      {/* Status filter tabs */}
      <div className="flex flex-wrap gap-2">
        {FILTER_TABS.map((tab) => (
          <button
            key={tab.key}
            type="button"
            onClick={() => setActiveFilter(tab.key)}
            className={cn(
              "rounded-lg border px-4 py-2 text-sm font-medium transition-colors",
              activeFilter === tab.key
                ? "border-transparent text-[#0A0F2C]"
                : "border-white/10 text-white/70 hover:border-[#C9A84C]/50 hover:text-white",
            )}
            style={activeFilter === tab.key ? { background: ADMIN_ACCENT } : undefined}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {error && <AdminErrorBanner message={error} />}

      <div className="overflow-hidden rounded-xl border border-white/5 bg-white/[0.02]">
        <Table>
          <TableHeader>
            <TableRow className="border-white/5 hover:bg-transparent">
              <TableHead className="text-white/50">Student Name</TableHead>
              <TableHead className="text-white/50">Student Email</TableHead>
              <TableHead className="text-white/50">Course Title</TableHead>
              <TableHead className="text-white/50">Amount</TableHead>
              <TableHead className="text-white/50">Status</TableHead>
              <TableHead className="text-white/50">Date</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {loading ? (
              <AdminTableSkeleton rows={6} cols={6} />
            ) : filtered.length === 0 ? (
              <TableRow className="border-white/5">
                <TableCell colSpan={6} className="py-12 text-center text-white/50">
                  No transactions found.
                </TableCell>
              </TableRow>
            ) : (
              filtered.map((tx) => (
                <TableRow key={tx.id} className="border-white/5 hover:bg-white/[0.03]">
                  <TableCell className="font-medium">{tx.student_name}</TableCell>
                  <TableCell className="text-white/70">{tx.student_email}</TableCell>
                  <TableCell className="text-white/70">{tx.course_title}</TableCell>
                  <TableCell>{formatNaira(tx.amount)}</TableCell>
                  <TableCell>
                    <TransactionStatusBadge status={tx.status} />
                  </TableCell>
                  <TableCell className="text-white/60">{tx.date}</TableCell>
                </TableRow>
              ))
            )}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

export default TransactionsAdmin;
