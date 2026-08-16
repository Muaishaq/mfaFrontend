import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import api from "@/services/api";

export type AuthUser = {
  id: string;
  name?: string;
  email: string;
  role?: "student" | "admin" | string;
  academy?: "forex" | "tech" | string;
};

type AuthContextValue = {
  user: AuthUser | null;
  token: string | null;
  isAuthenticated: boolean;
  loading: boolean;
  login: (email: string, password: string) => Promise<AuthUser>;
  register: (data: {
    full_name: string;
    email: string;
    password: string;
    academy?: "forex" | "tech" | string;
  }) => Promise<AuthUser>;
  logout: () => void;
  setSession: (token: string, user: AuthUser) => void;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// In-memory token store so the axios interceptor can read the current
// access token without touching localStorage.
let inMemoryToken: string | null = null;
export function getAccessToken() {
  return inMemoryToken;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [token, setToken] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  // Accept common response shapes: { token, user }, { accessToken, user },
  // { access_token, user }, { data: { token, user } }, or a bare user.
  function extractSession(payload: unknown): { token: string | null; user: AuthUser | null } {
    const p = (payload ?? {}) as Record<string, unknown>;
    const inner = (p.data && typeof p.data === "object" ? (p.data as Record<string, unknown>) : p);
    const token =
      (inner.token as string) ||
      (inner.accessToken as string) ||
      (inner.access_token as string) ||
      (inner.jwt as string) ||
      null;
    const user =
      ((inner.user as AuthUser) ||
        (inner.profile as AuthUser) ||
        (inner.currentUser as AuthUser) ||
        null) ??
      null;
    return { token, user };
  }

  useEffect(() => {
    if (typeof window === "undefined") return;
    let cancelled = false;
    // Silently restore the session using the httpOnly refresh cookie.
    (async () => {
      try {
        const { data } = await api.get("/auth/me", { withCredentials: true });
        if (cancelled) return;
        const { token: t, user: u } = extractSession(data);
        // /auth/me often returns just the user; keep any prior token if the
        // endpoint doesn't re-issue one, otherwise mark session as active.
        if (t) {
          inMemoryToken = t;
          setToken(t);
        } else if (u) {
          // No token in body (httpOnly cookie flow): synthesize a marker so
          // isAuthenticated reflects the live session.
          inMemoryToken = inMemoryToken || "cookie";
          setToken((prev) => prev || "cookie");
        }
        if (u) setUser(u);
      } catch {
        inMemoryToken = null;
        setToken(null);
        setUser(null);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const setSession = useCallback((nextToken: string, nextUser: AuthUser) => {
    inMemoryToken = nextToken;
    setToken(nextToken);
    setUser(nextUser);
  }, []);

  const login = useCallback<AuthContextValue["login"]>(
    async (email, password) => {
      const { data } = await api.post(
        "/auth/login",
        { email, password },
        { withCredentials: true },
      );
      const { token: t, user: u } = extractSession(data);
      if (!u) throw new Error("Login response missing user.");
      // If the backend uses httpOnly cookies and doesn't return a token in
      // the body, use a marker so isAuthenticated is true and PrivateRoute
      // stops bouncing to /auth/login.
      setSession(t || "cookie", u);
      return u;
    },
    [setSession],
  );

  const register = useCallback<AuthContextValue["register"]>(
    async (payload) => {
      const { data } = await api.post("/auth/register", payload, {
        withCredentials: true,
      });
      const { token: t, user: u } = extractSession(data);
      if (!u) throw new Error("Register response missing user.");
      setSession(t || "cookie", u);
      return u;
    },
    [setSession],
  );

  const logout = useCallback(() => {
    inMemoryToken = null;
    setToken(null);
    setUser(null);
    // Best-effort: tell the server to clear the refresh cookie.
    api.post("/auth/logout", null, { withCredentials: true }).catch(() => {});
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isAuthenticated: Boolean(token),
      loading,
      login,
      register,
      logout,
      setSession,
    }),
    [user, token, loading, login, register, logout, setSession],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within an AuthProvider");
  return ctx;
}