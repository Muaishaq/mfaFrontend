import { Link } from "@tanstack/react-router";
import { Users, Calendar } from "lucide-react";

interface Batch {
  id: string;
  name: string;
  academy: "forex" | "tech";
  max_students: number;
  status: "open" | "closed" | "completed";
  open_date?: string;
  close_date?: string;
  _count?: {
    enrollments: number;
  };
}

interface BatchCardProps {
  batch: Batch;
  isLoggedIn: boolean;
  hasApplied?: boolean;
}

export function BatchCard({ batch, isLoggedIn, hasApplied = false }: BatchCardProps) {
  const isTech = batch.academy === "tech";
  const accent = isTech ? "#00CFFF" : "#C9A84C";
  const enrolledCount = batch._count?.enrollments || 0;
  const spotsRemaining = batch.max_students - enrolledCount;
  const isClosed = batch.status !== "open";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] p-6 flex flex-col gap-4 hover:border-white/20 transition-colors">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <span
            className="text-xs font-semibold uppercase tracking-wider px-2 py-0.5 rounded-full"
            style={{
              color: accent,
              background: `${accent}15`,
              border: `1px solid ${accent}30`,
            }}
          >
            {isTech ? "Tech Academy" : "Forex Academy"}
          </span>
          <h3 className="mt-2 text-white font-semibold text-lg">{batch.name}</h3>
        </div>
        {isClosed && (
          <span className="px-3 py-1 rounded-full text-xs font-semibold bg-white/10 text-white/50 border border-white/10">
            Registration Closed
          </span>
        )}
      </div>

      <div className="flex items-center gap-4 text-sm text-white/60">
        <div className="flex items-center gap-2">
          <Users className="h-4 w-4" />
          <span>
            {enrolledCount} / {batch.max_students} enrolled
          </span>
        </div>
        {!isClosed && spotsRemaining > 0 && (
          <span className="text-white/40">• {spotsRemaining} spots remaining</span>
        )}
      </div>

      {batch.open_date && (
        <div className="flex items-center gap-2 text-sm text-white/50">
          <Calendar className="h-4 w-4" />
          <span>
            Opens: {new Date(batch.open_date).toLocaleDateString()}
          </span>
        </div>
      )}

      <div className="mt-auto pt-4 border-t border-white/5">
        {hasApplied ? (
          <span className="inline-flex items-center justify-center w-full py-2.5 rounded-xl font-semibold text-sm bg-yellow-500/20 text-yellow-400 border border-yellow-500/30">
            Application Pending
          </span>
        ) : isClosed ? (
          <span className="inline-flex items-center justify-center w-full py-2.5 rounded-xl font-semibold text-sm bg-white/5 text-white/40 border border-white/10">
            Registration Closed
          </span>
        ) : !isLoggedIn ? (
          <Link
            to={isTech ? "/tech/register" : "/forex/register"}
            className="block w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent, color: "#0A0F2C" }}
          >
            Sign Up to Apply
          </Link>
        ) : (
          <Link
            to={`/batches/${batch.id}`}
            className="block w-full text-center py-2.5 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90"
            style={{ backgroundColor: accent, color: "#0A0F2C" }}
          >
            Apply Now
          </Link>
        )}
      </div>
    </div>
  );
}
