import { Loader2 } from "lucide-react";
import type { ReactNode } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  TableBody,
  TableCell,
  TableRow,
} from "@/components/ui/table";
import { cn } from "@/lib/utils";

/** Gold accent used across all admin pages. */
export const ADMIN_ACCENT = "#C9A84C";
export const ADMIN_BG = "#0A0F2C";
export const TECH_ACCENT = "#00CFFF";

/** Format Naira amounts as ₦XX,XXX */
export function formatNaira(amount: number) {
  return `₦${amount.toLocaleString("en-NG", { maximumFractionDigits: 0 })}`;
}

/** Extract an array from common API list response shapes. */
export function extractList<T>(data: unknown): T[] {
  if (Array.isArray(data)) return data;
  const obj = (data ?? {}) as Record<string, unknown>;
  const inner = (obj.data && typeof obj.data === "object" ? obj.data : obj) as Record<
    string,
    unknown
  >;
  if (Array.isArray(inner.items)) return inner.items as T[];
  if (Array.isArray(inner.students)) return inner.students as T[];
  if (Array.isArray(inner.courses)) return inner.courses as T[];
  if (Array.isArray(inner.batches)) return inner.batches as T[];
  if (Array.isArray(inner.enrollments)) return inner.enrollments as T[];
  if (Array.isArray(inner.sessions)) return inner.sessions as T[];
  if (Array.isArray(inner.transactions)) return inner.transactions as T[];
  if (Array.isArray(inner.notifications)) return inner.notifications as T[];
  return [];
}

/** Payment transaction status badge (success / pending / failed). */
export function TransactionStatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        normalized === "success" && "bg-emerald-500/20 text-emerald-400",
        normalized === "pending" && "bg-amber-500/20 text-amber-400",
        normalized === "failed" && "bg-red-500/20 text-red-400",
        !["success", "pending", "failed"].includes(normalized) && "bg-white/10 text-white/60",
      )}
    >
      {status}
    </span>
  );
}

/** Inline success banner for completed admin actions. */
export function AdminSuccessBanner({ message }: { message: string }) {
  return (
    <div
      className="rounded-xl border px-4 py-3 text-sm"
      style={{ borderColor: `${ADMIN_ACCENT}44`, background: `${ADMIN_ACCENT}15`, color: ADMIN_ACCENT }}
    >
      {message}
    </div>
  );
}

/** Academy badge — gold for Forex, blue for Tech. */
export function AcademyBadge({ academy }: { academy: string }) {
  const isTech = academy.toLowerCase() === "tech";
  const color = isTech ? TECH_ACCENT : ADMIN_ACCENT;
  return (
    <span
      className="inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[#0A0F2C]"
      style={{ background: color }}
    >
      {isTech ? "Tech" : "Forex"}
    </span>
  );
}

/** Generic status badge with color coding. */
export function StatusBadge({ status }: { status: string }) {
  const normalized = status.toLowerCase();
  const isSuccess = ["active", "completed", "paid", "success", "approved", "open"].includes(
    normalized,
  );
  const isPending = ["pending", "processing", "awaiting"].includes(normalized);
  const isFailed = ["failed", "cancelled", "canceled", "rejected", "closed", "suspended"].includes(
    normalized,
  );
  const isCompleted = normalized === "completed";

  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        isSuccess && "bg-emerald-500/20 text-emerald-400",
        isPending && "bg-amber-500/20 text-amber-400",
        isFailed && !isCompleted && "bg-red-500/20 text-red-400",
        isCompleted && "bg-white/10 text-white/50",
        !isSuccess && !isPending && !isFailed && !isCompleted && "bg-white/10 text-white/60",
      )}
    >
      {status}
    </span>
  );
}

/** Course type badge (free / promo / paid). */
export function CourseTypeBadge({ type }: { type: string }) {
  const normalized = type.toLowerCase();
  return (
    <span
      className={cn(
        "inline-flex rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider",
        normalized === "free" && "bg-emerald-500/20 text-emerald-400",
        normalized === "promo" && "bg-amber-500/20 text-amber-400",
        normalized === "paid" && "bg-white/10 text-white/80",
      )}
    >
      {type}
    </span>
  );
}

/** Page header with optional action button on the right. */
export function AdminPageHeader({
  title,
  description,
  action,
}: {
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
      <div>
        <p className="text-xs uppercase tracking-[0.2em]" style={{ color: ADMIN_ACCENT }}>
          Admin Panel
        </p>
        <h1 className="mt-2 text-3xl font-semibold md:text-4xl">{title}</h1>
        {description && <p className="mt-2 text-sm text-white/60">{description}</p>}
      </div>
      {action}
    </div>
  );
}

/** Inline error banner for failed API calls. */
export function AdminErrorBanner({ message }: { message: string }) {
  return (
    <div className="rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
      {message}
    </div>
  );
}

/** Skeleton rows for admin tables while loading. */
export function AdminTableSkeleton({ rows, cols }: { rows: number; cols: number }) {
  return (
    <>
      {Array.from({ length: rows }).map((_, i) => (
        <TableRow key={i} className="border-white/5">
          {Array.from({ length: cols }).map((__, j) => (
            <TableCell key={j}>
              <Skeleton className="h-4 w-full bg-white/10" />
            </TableCell>
          ))}
        </TableRow>
      ))}
    </>
  );
}

/** Gold-styled primary button for admin actions. */
export function AdminPrimaryButton({
  children,
  loading,
  disabled,
  onClick,
  type = "button",
  className,
}: {
  children: ReactNode;
  loading?: boolean;
  disabled?: boolean;
  onClick?: () => void;
  type?: "button" | "submit";
  className?: string;
}) {
  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2 text-sm font-semibold text-[#0A0F2C] transition-opacity disabled:opacity-50",
        className,
      )}
      style={{ background: ADMIN_ACCENT }}
    >
      {loading && <Loader2 className="h-4 w-4 animate-spin" />}
      {children}
    </button>
  );
}

/** Outline button styled for the admin dark theme. */
export function AdminOutlineButton({
  children,
  onClick,
  disabled,
  className,
}: {
  children: ReactNode;
  onClick?: () => void;
  disabled?: boolean;
  className?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      className={cn(
        "inline-flex items-center justify-center gap-2 rounded-lg border border-white/10 px-4 py-2 text-sm font-medium text-white/80 transition-colors hover:border-[#C9A84C]/50 hover:text-white disabled:opacity-50",
        className,
      )}
    >
      {children}
    </button>
  );
}

/** Shared dark-theme class names for modals and sheets. */
export const adminModalClass =
  "border-white/10 bg-[#0A0F2C] text-white sm:max-w-lg";
export const adminSheetClass =
  "border-white/10 bg-[#0A0F2C] text-white w-full sm:max-w-md overflow-y-auto";
export const adminInputClass =
  "border-white/10 bg-white/5 text-white placeholder:text-white/40";
