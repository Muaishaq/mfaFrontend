import { Link, Navigate } from "@tanstack/react-router";
import { useAuth } from "@/context/AuthContext";

export function AuthChoice({ mode }: { mode: "login" | "register" }) {
  const { isAuthenticated, user, loading } = useAuth();

  if (loading) {
    return (
      <main
        className="flex min-h-screen items-center justify-center text-muted-foreground"
        style={{ background: "#0A0F2C" }}
      >
        <span className="inline-block h-6 w-6 animate-spin rounded-full border-2 border-white/40 border-t-transparent" />
      </main>
    );
  }

  if (isAuthenticated) {
    return <Navigate to={user?.role === "admin" ? "/admin" : "/dashboard"} replace />;
  }

  const isLogin = mode === "login";
  const verb = isLogin ? "Login to" : "Register for";
  const forexTo = isLogin ? "/forex/login" : "/forex/register";
  const techTo = isLogin ? "/tech/login" : "/tech/register";

  return (
    <main
      className="flex min-h-screen items-center justify-center px-4 py-12 text-foreground"
      style={{ background: "#0A0F2C" }}
    >
      <div className="w-full max-w-2xl text-center">
        <Link to="/" className="font-display text-lg font-semibold text-white">
          TECH<span style={{ color: "#C9A84C" }}>MFA</span>
        </Link>
        <h1 className="mt-8 text-3xl font-semibold sm:text-4xl">
          {isLogin ? "Welcome back" : "Create your account"}
        </h1>
        <p className="mt-3 text-muted-foreground">
          Choose which academy you belong to.
        </p>

        <div className="mt-12 grid gap-6 sm:grid-cols-2">
          <Link
            to={forexTo}
            className="group relative overflow-hidden rounded-2xl px-6 py-10 text-left transition-all duration-300 hover:scale-[1.02]"
            style={{
              background:
                "linear-gradient(135deg, rgba(201,168,76,0.15) 0%, rgba(201,168,76,0.04) 100%)",
              border: "1px solid rgba(201,168,76,0.45)",
              boxShadow: "0 8px 40px -12px rgba(201,168,76,0.4)",
            }}
          >
            <span
              className="text-xs font-semibold uppercase tracking-[0.25em]"
              style={{ color: "#C9A84C" }}
            >
              Forex Academy
            </span>
            <p className="mt-3 font-display text-2xl font-semibold text-white">
              {verb} Forex Academy
            </p>
            <p className="mt-2 text-sm text-white/60">
              Charts, discipline, price action.
            </p>
            <span
              className="mt-6 inline-block rounded-md px-4 py-2 text-sm font-semibold"
              style={{ background: "#C9A84C", color: "#0A0F2C" }}
            >
              {isLogin ? "Login" : "Register"} →
            </span>
          </Link>

          <Link
            to={techTo}
            className="group relative overflow-hidden rounded-2xl px-6 py-10 text-left transition-all duration-300 hover:scale-[1.02]"
            style={{
              background:
                "linear-gradient(135deg, rgba(0,207,255,0.15) 0%, rgba(0,207,255,0.04) 100%)",
              border: "1px solid rgba(0,207,255,0.45)",
              boxShadow: "0 8px 40px -12px rgba(0,207,255,0.4)",
            }}
          >
            <span
              className="text-xs font-semibold uppercase tracking-[0.25em]"
              style={{ color: "#00CFFF" }}
            >
              Tech Academy
            </span>
            <p className="mt-3 font-display text-2xl font-semibold text-white">
              {verb} Tech Academy
            </p>
            <p className="mt-2 text-sm text-white/60">
              Software, AI, product craft.
            </p>
            <span
              className="mt-6 inline-block rounded-md px-4 py-2 text-sm font-semibold"
              style={{ background: "#00CFFF", color: "#0A0F2C" }}
            >
              {isLogin ? "Login" : "Register"} →
            </span>
          </Link>
        </div>

        <p className="mt-10 text-sm text-muted-foreground">
          {isLogin ? (
            <>
              Don't have an account?{" "}
              <Link to="/auth/register" className="text-white underline">
                Create one
              </Link>
            </>
          ) : (
            <>
              Already have an account?{" "}
              <Link to="/auth/login" className="text-white underline">
                Sign in
              </Link>
            </>
          )}
        </p>
      </div>
    </main>
  );
}