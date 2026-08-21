import { createFileRoute, useSearch } from "@tanstack/react-router";
import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { api } from "@/services/api";
import { Eye, EyeOff } from "lucide-react";

export const Route = createFileRoute("/auth/reset-password")({
  head: () => ({
    meta: [
      { title: "Reset Password — TECH MFA" },
      { name: "description", content: "Reset your TECH MFA account password." },
    ],
  }),
  component: ResetPasswordPage,
});

function ResetPasswordPage() {
  const search = useSearch({ from: "/auth/reset-password" });
  const navigate = useNavigate();
  const token = search.token as string;

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);

    if (!token) {
      setError("Invalid or missing reset token. Please request a new password reset link.");
      return;
    }

    if (password.length < 8) {
      setError("Password must be at least 8 characters");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await api.post("/auth/reset-password", { token, password });
      setSuccess(true);
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } } })?.response?.data
          ?.message ?? (err as Error)?.message ?? "Failed to reset password";
      setError(msg);
    } finally {
      setLoading(false);
    }
  }

  if (!token) {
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
              border: "1px solid rgba(231, 76, 60, 0.25)",
            }}
          >
            <h1 className="text-2xl font-semibold text-white">Invalid Reset Link</h1>
            <p className="mt-2 text-sm text-white/60">
              The password reset link is invalid or has expired. Please request a new one.
            </p>
            <Link
              to="/auth/forgot-password"
              className="mt-6 inline-block rounded-md px-4 py-3 text-sm font-semibold"
              style={{
                background: "linear-gradient(135deg, #E8C870 0%, #C9A84C 50%, #9C8233 100%)",
                color: "#0A0F2C",
              }}
            >
              Request New Link
            </Link>
          </div>
        </div>
      </main>
    );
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
          <h1 className="text-2xl font-semibold text-white">Reset Password</h1>
          <p className="mt-2 text-sm text-white/60">
            Create a new password for your account.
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
              Password reset successfully! You can now login with your new password.
              <button
                onClick={() => navigate({ to: "/auth/login" })}
                className="mt-4 block w-full rounded-md px-4 py-3 text-sm font-semibold"
                style={{
                  background: "linear-gradient(135deg, #E8C870 0%, #C9A84C 50%, #9C8233 100%)",
                  color: "#0A0F2C",
                }}
              >
                Go to Login
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  New Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? "text" : "password"}
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full rounded-md bg-transparent px-4 py-3 text-sm text-white outline-none transition-all pr-10"
                    style={{
                      border: "1px solid rgba(201, 168, 76, 0.3)",
                    }}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Confirm New Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    className="w-full rounded-md bg-transparent px-4 py-3 text-sm text-white outline-none transition-all pr-10"
                    style={{
                      border: "1px solid rgba(201, 168, 76, 0.3)",
                    }}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
                  >
                    {showConfirmPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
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
                    Resetting...
                  </span>
                ) : (
                  "Reset Password"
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
