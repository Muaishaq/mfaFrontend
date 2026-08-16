import { useState, useEffect } from "react";
import { createFileRoute, useNavigate, useSearch } from "@tanstack/react-router";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { CheckCircle, XCircle, Loader } from "lucide-react";

export const Route = createFileRoute("/PaymentSuccess")({
  validateSearch: (search: Record<string, unknown>) => ({
    reference: (search.reference as string) || "",
    trxref: (search.trxref as string) || "",
  }),
  component: PaymentSuccess,
});

function PaymentSuccess() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const search = useSearch({ from: "/payment/success" });
  const reference = search.reference || search.trxref;
  const [status, setStatus] = useState<"loading" | "success" | "failed">("loading");
  const [message, setMessage] = useState("");

  const accent = user?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  useEffect(() => {
    const verify = async () => {
      if (!reference) {
        setStatus("failed");
        setMessage("No payment reference found.");
        return;
      }
      try {
        const res = await api.get(`/payments/verify/${reference}`);
        if (res.data?.success) {
          setStatus("success");
          setMessage("Your payment was successful! You now have full access to your course.");
        } else {
          setStatus("failed");
          setMessage("Payment verification failed. Please contact support.");
        }
      } catch (e: any) {
        setStatus("failed");
        setMessage(e?.response?.data?.message || "Payment verification failed.");
      }
    };
    verify();
  }, [reference]);

  return (
    <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center p-6">
      <div className="w-full max-w-md text-center space-y-6">
        {status === "loading" && (
          <>
            <div className="w-20 h-20 rounded-full bg-white/5 flex items-center justify-center mx-auto">
              <Loader size={32} className="text-white/50 animate-spin" />
            </div>
            <h2 className="text-white text-2xl font-bold">Verifying Payment...</h2>
            <p className="text-white/50">Please wait while we confirm your payment.</p>
          </>
        )}

        {status === "success" && (
          <>
            <div
              className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
              style={{ backgroundColor: `${accent}20` }}
            >
              <CheckCircle size={40} style={{ color: accent }} />
            </div>
            <h2 className="text-white text-2xl font-bold">Payment Successful! 🎉</h2>
            <p className="text-white/60">{message}</p>
            <div className="space-y-3 pt-4">
              <button
                onClick={() => navigate({ to: "/dashboard/courses" })}
                className="w-full py-3 rounded-xl font-semibold text-sm text-black"
                style={{ backgroundColor: accent }}
              >
                Go to My Courses
              </button>
              <button
                onClick={() => navigate({ to: "/dashboard" })}
                className="w-full py-3 rounded-xl font-semibold text-sm border border-white/10 text-white/70 hover:text-white"
              >
                Back to Dashboard
              </button>
            </div>
          </>
        )}

        {status === "failed" && (
          <>
            <div className="w-20 h-20 rounded-full bg-red-500/10 flex items-center justify-center mx-auto">
              <XCircle size={40} className="text-red-400" />
            </div>
            <h2 className="text-white text-2xl font-bold">Payment Failed</h2>
            <p className="text-white/60">{message}</p>
            <div className="space-y-3 pt-4">
              <button
                onClick={() => navigate({ to: -1 })}
                className="w-full py-3 rounded-xl font-semibold text-sm"
                style={{ backgroundColor: accent, color: "#0A0F2C" }}
              >
                Try Again
              </button>
              <button
                onClick={() => navigate({ to: "/dashboard" })}
                className="w-full py-3 rounded-xl font-semibold text-sm border border-white/10 text-white/70 hover:text-white"
              >
                Back to Dashboard
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
