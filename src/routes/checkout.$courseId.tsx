import { useState, useEffect } from "react";
import { useParams, useNavigate } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { ArrowLeft, Lock, CheckCircle } from "lucide-react";

export const Route = createFileRoute("/checkout/$courseId")({
  component: Checkout,
});

interface Course {
  id: string;
  title: string;
  description?: string;
  academy: string;
  type: string;
  price: number;
  thumbnail_url?: string;
}

function Checkout() {
  const { courseId } = useParams({ from: "/checkout/$courseId" });
  const navigate = useNavigate();
  const { user } = useAuth();
  const [course, setCourse] = useState<Course | null>(null);
  const [loading, setLoading] = useState(true);
  const [initiating, setInitiating] = useState(false);
  const [error, setError] = useState("");

  const accent = course?.academy === "tech" ? "#00CFFF" : "#C9A84C";

  useEffect(() => {
    const fetchCourse = async () => {
      try {
        const res = await api.get(`/courses/${courseId}`);
        setCourse(res.data?.data?.course);
      } catch (e) {
        setError("Course not found");
      } finally {
        setLoading(false);
      }
    };
    fetchCourse();
  }, [courseId]);

  const handlePayment = async () => {
    if (!user) {
      navigate({ to: "/auth/login" });
      return;
    }
    setInitiating(true);
    setError("");
    try {
      const res = await api.post("/payments/initiate", { course_id: courseId });
      const { authorization_url } = res.data?.data || {};
      if (authorization_url) {
        window.location.href = authorization_url;
      } else {
        setError("Failed to initialize payment. Please try again.");
      }
    } catch (e: any) {
      setError(e?.response?.data?.message || "Payment failed. Please try again.");
    } finally {
      setInitiating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-[#C9A84C] border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!course) {
    return (
      <div className="min-h-screen bg-[#0A0F2C] flex items-center justify-center text-white/50">
        Course not found
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0A0F2C] flex flex-col">
      {/* Header */}
      <div className="border-b border-white/10 px-6 py-4 flex items-center gap-4">
        <button
          onClick={() => navigate({ to: -1 })}
          className="text-white/50 hover:text-white flex items-center gap-2 text-sm"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <span className="text-white font-semibold">Secure Checkout</span>
        <Lock size={14} className="text-white/30" />
      </div>

      {/* Content */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8">

          {/* Order Summary */}
          <div className="space-y-6">
            <h2 className="text-white text-xl font-bold">Order Summary</h2>
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
              {/* Course info */}
              <div className="flex gap-4">
                <div
                  className="w-20 h-20 rounded-xl flex items-center justify-center shrink-0"
                  style={{ backgroundColor: `${accent}20`, border: `1px solid ${accent}30` }}
                >
                  <span className="text-2xl">📚</span>
                </div>
                <div className="flex-1 min-w-0">
                  <span
                    className="text-xs font-semibold uppercase tracking-wider"
                    style={{ color: accent }}
                  >
                    {course.academy === "forex" ? "Forex Academy" : "Tech Academy"}
                  </span>
                  <h3 className="text-white font-semibold mt-1">{course.title}</h3>
                  {course.description && (
                    <p className="text-white/40 text-xs mt-1 line-clamp-2">{course.description}</p>
                  )}
                </div>
              </div>

              <div className="border-t border-white/10 pt-4 space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Course fee</span>
                  <span className="text-white">₦{Number(course.price).toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-white/50">Processing fee</span>
                  <span className="text-white">₦0</span>
                </div>
                <div className="border-t border-white/10 pt-2 flex justify-between font-bold">
                  <span className="text-white">Total</span>
                  <span className="text-white text-lg">₦{Number(course.price).toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* What you get */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
              <h3 className="text-white font-semibold mb-4">What you get</h3>
              <div className="space-y-3">
                {[
                  "Full lifetime access to course content",
                  "Access to recorded live sessions",
                  "Community access with fellow students",
                  "Certificate of completion",
                ].map((item) => (
                  <div key={item} className="flex items-center gap-3">
                    <CheckCircle size={16} style={{ color: accent }} className="shrink-0" />
                    <span className="text-white/70 text-sm">{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Payment Panel */}
          <div className="space-y-6">
            <h2 className="text-white text-xl font-bold">Payment</h2>

            {/* Student info */}
            {user && (
              <div className="bg-white/5 border border-white/10 rounded-2xl p-6">
                <h3 className="text-white/60 text-sm font-semibold mb-3">Paying as</h3>
                <p className="text-white font-medium">{user.full_name}</p>
                <p className="text-white/50 text-sm">{user.email}</p>
              </div>
            )}

            {/* Paystack info */}
            <div className="bg-white/5 border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-white font-semibold">Pay with Paystack</h3>
                <div className="flex gap-2 items-center">
                  <Lock size={12} className="text-green-400" />
                  <span className="text-green-400 text-xs">Secure</span>
                </div>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                You'll be redirected to Paystack's secure payment page. We accept cards, bank transfers, and USSD.
              </p>
              <div className="flex gap-2 text-xs text-white/30">
                <span>💳 Visa</span>
                <span>💳 Mastercard</span>
                <span>🏦 Bank Transfer</span>
                <span>📱 USSD</span>
              </div>
            </div>

            {error && (
              <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4 text-red-400 text-sm">
                {error}
              </div>
            )}

            <button
              onClick={handlePayment}
              disabled={initiating}
              className="w-full py-4 rounded-xl font-bold text-base transition-all disabled:opacity-50 flex items-center justify-center gap-2"
              style={{ backgroundColor: accent, color: "#0A0F2C" }}
            >
              {initiating ? (
                <>
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin" />
                  Initializing...
                </>
              ) : (
                <>
                  <Lock size={16} />
                  Pay ₦{Number(course.price).toLocaleString()} Securely
                </>
              )}
            </button>

            <p className="text-white/30 text-xs text-center">
              By completing this purchase you agree to our terms of service.
              Payments are processed securely by Paystack.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
