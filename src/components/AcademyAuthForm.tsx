import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";
import { Eye, EyeOff } from "lucide-react";

type Variant = "forex" | "tech";
type Mode = "login" | "register";

const palettes: Record<Variant, { color: string; rgb: string }> = {
  forex: { color: "var(--forex)", rgb: "201,168,76" },
  tech: { color: "var(--tech)", rgb: "0,207,255" },
};

function FloatField({
  label,
  type,
  value,
  onChange,
  rgb,
  showToggle = false,
}: {
  label: string;
  type: string;
  value: string;
  onChange: (v: string) => void;
  rgb: string;
  showToggle?: boolean;
}) {
  const [focused, setFocused] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const active = focused || value.length > 0;
  const inputType = showToggle && type === "password" ? (showPassword ? "text" : "password") : type;

  return (
    <label className="relative block">
      <input
        required
        type={inputType}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        className="peer w-full rounded-md bg-transparent px-3 pb-2 pt-5 text-sm text-foreground outline-none transition-all"
        style={{
          border: `1px solid rgba(${rgb}, ${focused ? 0.65 : 0.3})`,
          boxShadow: focused ? `0 0 0 3px rgba(${rgb}, 0.15)` : "none",
          paddingRight: showToggle ? "2.5rem" : "0.75rem",
        }}
      />
      <span
        className="pointer-events-none absolute left-3 transition-all duration-200"
        style={{
          top: active ? "0.35rem" : "0.95rem",
          fontSize: active ? "0.7rem" : "0.875rem",
          color: active ? `rgba(${rgb}, 0.9)` : "rgba(255,255,255,0.55)",
          letterSpacing: active ? "0.05em" : "0",
          textTransform: active ? "uppercase" : "none",
        }}
      >
        {label}
      </span>
      {showToggle && type === "password" && (
        <button
          type="button"
          onClick={() => setShowPassword(!showPassword)}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-white/60 hover:text-white transition-colors"
          style={{ marginTop: "0.25rem" }}
        >
          {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
        </button>
      )}
    </label>
  );
}

export function AcademyAuthForm({
  variant,
  mode = "register",
  academy,
}: {
  variant: Variant;
  mode?: Mode;
  academy?: "forex" | "tech";
}) {
  const { register, login } = useAuth();
  const navigate = useNavigate();
  const { color, rgb } = palettes[variant];
  const isLogin = mode === "login";

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const loginPath = variant === "forex" ? "/forex/login" : "/tech/login";
  const isDuplicateEmailError =
    !isLogin && error?.toLowerCase().includes("account with this email already exists");

  async function redirectAfterRegister() {
    await new Promise((resolve) => setTimeout(resolve, 500));
    try {
      navigate({ to: "/dashboard" });
    } catch {
      window.location.href = "/dashboard";
      return;
    }
    window.setTimeout(() => {
      if (window.location.pathname.endsWith("/register")) {
        window.location.href = "/dashboard";
      }
    }, 500);
  }

  async function handleSubmit(e: FormEvent) {
    e.preventDefault();
    setError(null);
    if (!isLogin && password !== confirm) {
      setError("Passwords do not match.");
      return;
    }
    setSubmitting(true);
    let redirecting = false;
    try {
      if (isLogin) {
        const user = await login(email, password);
        navigate({ to: user?.role === "admin" ? "/admin" : "/dashboard" });
      } else {
        await register({ full_name: name, email, password, academy: academy ?? variant });
        redirecting = true;
        await redirectAfterRegister();
      }
    } catch (err: unknown) {
      const msg =
        (err as { response?: { data?: { message?: string } }; message?: string })?.response
          ?.data?.message ?? (err as Error)?.message ?? (isLogin ? "Login failed" : "Registration failed");
      setError(msg);
    } finally {
      if (!redirecting) setSubmitting(false);
    }
  }

  return (
    <div
      className="w-full max-w-md rounded-2xl p-8 shadow-2xl"
      style={{
        background: "rgba(10, 15, 44, 0.55)",
        backdropFilter: "blur(20px)",
        border: `1px solid rgba(${rgb}, 0.25)`,
      }}
    >
      <Link to="/" className="font-display text-lg font-semibold">
        TECH<span style={{ color }}>MFA</span>
      </Link>
      <h1 className="mt-6 text-2xl font-semibold">
        {isLogin
          ? `Welcome back to ${variant === "forex" ? "Forex" : "Tech"} Academy`
          : `Join the ${variant === "forex" ? "Forex" : "Tech"} Academy`}
      </h1>
      <p className="mt-1 text-sm text-muted-foreground">
        {isLogin
          ? "Sign in to continue your journey."
          : "Create your account to reserve a seat in the next cohort."}
      </p>

      <form onSubmit={handleSubmit} className="mt-7 space-y-4">
        {!isLogin && (
          <FloatField label="Full name" type="text" value={name} onChange={setName} rgb={rgb} />
        )}
        <FloatField label="Email" type="email" value={email} onChange={setEmail} rgb={rgb} />
        <FloatField label="Password" type="password" value={password} onChange={setPassword} rgb={rgb} showToggle />
        {isLogin && (
          <div className="-mt-1 text-right">
            <Link
              to="/auth/forgot-password"
              className="text-xs underline"
              style={{ color: `rgba(${rgb}, 0.9)` }}
            >
              Forgot password?
            </Link>
          </div>
        )}
        {!isLogin && (
          <FloatField label="Confirm password" type="password" value={confirm} onChange={setConfirm} rgb={rgb} showToggle />
        )}

        {error && (
          <div
            className="rounded-md px-3 py-2 text-sm"
            style={{
              background: "rgba(231, 76, 60, 0.12)",
              border: "1px solid rgba(231, 76, 60, 0.4)",
              color: "var(--danger)",
            }}
          >
            {error}
            {isDuplicateEmailError && (
              <p className="mt-2">
                Already registered?{" "}
                <Link to={loginPath} className="underline" style={{ color }}>
                  Log in here
                </Link>
              </p>
            )}
          </div>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="group relative mt-2 w-full overflow-hidden rounded-md px-4 py-3 text-sm font-semibold transition-all duration-200 hover:scale-[1.01] disabled:opacity-60"
          style={{
            background:
              variant === "forex"
                ? "linear-gradient(135deg, #E8C870 0%, #C9A84C 50%, #9C8233 100%)"
                : "linear-gradient(135deg, #6FE5FF 0%, #00CFFF 50%, #0090B5 100%)",
            color: "#0A0F2C",
            boxShadow: `0 8px 24px -8px rgba(${rgb}, 0.6)`,
          }}
        >
          {submitting ? (
            <span className="inline-flex items-center justify-center gap-2">
              <span
                className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
              />
              {isLogin ? "Signing in…" : "Creating account…"}
            </span>
          ) : (
            isLogin ? "Sign in" : "Create account"
          )}
        </button>

        <p className="text-center text-sm text-muted-foreground">
          {isLogin ? (
            <>
              New to the academy?{" "}
              <Link
                to={variant === "forex" ? "/forex/register" : "/tech/register"}
                className="underline"
                style={{ color }}
              >
                Create an account
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link
                to={variant === "forex" ? "/forex/login" : "/tech/login"}
                className="underline"
                style={{ color }}
              >
                Log in
              </Link>
            </>
          )}
        </p>
      </form>
    </div>
  );
}