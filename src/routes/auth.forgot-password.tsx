import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { api } from "@/services/api";

export const Route = createFileRoute("/auth/forgot-password")({
  head: () => ({
    meta: [
      { title: "Forgot Password — TECH MFA" },
      { name: "description", content: "Reset your TECH MFA account password." },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await api.post("/auth/forgot-password", { email });
      setSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? (err as Error)?.message ?? "Failed to send reset email";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      className="flex min-h-screen items-center justify-center px-4 py-12 text-foreground"
      style={{ background: "#0A0F2C" }}
    >
      <div className="w-full max-w-md">
        <Link to="/" className="font-display text-lg font-semibold text-white">
          TECH<span style={{ color: "#C9A84C" }}>MFA</span>
        </Link>
        
        <div
          className="mt-8 rounded-2xl p-8 shadow-2xl"
          style={{
            background: "rgba(10, 15, 44, 0.55)",
            backdropFilter: "blur(20px)",
            border: "1px solid rgba(201, 168, 76, 0.25)",
          }}
        >
          <h1 className="text-2xl font-semibold text-white">Forgot Password</h1>
          <p className="mt-2 text-sm text-white/60">
            Enter your email address and we'll send you a link to reset your password.
          </p>

          {success ? (
            <div
              className="mt-6 rounded-md px-4 py-3 text-sm"
              style={{
                background: "rgba(46, 204, 113, 0.12)",
                border: "1px solid rgba(46, 204, 113, 0.4)",
                color: "#2ECC71",
              }}
            >
              If an account with this email exists, a password reset link has been sent. Please check your inbox.
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full rounded-md bg-transparent px-4 py-3 text-sm text-white outline-none transition-all"
                  style={{
                    border: "1px solid rgba(201, 168, 76, 0.3)",
                  }}
                  placeholder="you@example.com"
                />
              </div>

              {error && (
                <div
                  className="rounded-md px-3 py-2 text-sm"
                  style={{
                    background: "rgba(231, 76, 60, 0.12)",
                    border: "1px solid rgba(231, 76, 60, 0.4)",
                    color: "#E74C3C",
                  }}
                >
                  {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading}
                className="w-full rounded-md px-4 py-3 text-sm font-semibold transition-all duration-200 hover:scale-[1.01] disabled:opacity-60"
                style={{
                  background: "linear-gradient(135deg, #E8C870 0%, #C9A84C 50%, #9C8233 100%)",
                  color: "#0A0F2C",
                  boxShadow: "0 8px 24px -8px rgba(201, 168, 76, 0.6)",
                }}
              >
                {loading ? (
                  <span className="inline-flex items-center justify-center gap-2">
                    <span className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                    Sending...
                  </span>
                ) : (
                  "Send Reset Link"
                )}
              </button>
            </form>
          )}

          <p className="mt-6 text-center text-sm text-white/60">
            Remember your password?{" "}
            <Link to="/auth/login" className="underline" style={{ color: "#C9A84C" }}>
              Sign in
            </Link>
          </p>
        </div>
      </div>
    </main>
  );
}
