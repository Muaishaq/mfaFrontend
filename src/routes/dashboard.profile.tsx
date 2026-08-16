import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Camera } from "lucide-react";
import api from "@/services/api";
import { useAuth } from "@/context/AuthContext";
import { getAcademyAccent } from "@/components/dashboard/DashboardShell";

export const Route = createFileRoute("/dashboard/profile")({
  head: () => ({ meta: [{ title: "Profile — TECH MFA" }] }),
  component: ProfilePage,
});

function ProfilePage() {
  const { user } = useAuth();
  const accent = getAcademyAccent(user as unknown as { academy?: string } | null);
  const [name, setName] = useState(user?.name || "");
  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ kind: "ok" | "err"; text: string } | null>(null);

  const initials = user?.name?.split(" ").map((s) => s[0]).slice(0, 2).join("").toUpperCase() || "S";

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    if (newPw && newPw !== confirmPw) {
      setMessage({ kind: "err", text: "New passwords do not match" });
      return;
    }
    setSaving(true);
    try {
      await api.put("/auth/profile", {
        name,
        ...(newPw ? { currentPassword: currentPw, newPassword: newPw } : {}),
      });
      setMessage({ kind: "ok", text: "Profile updated" });
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } catch (e: unknown) {
      const err = e as { response?: { data?: { message?: string } } };
      setMessage({ kind: "err", text: err?.response?.data?.message || "Could not save" });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="max-w-2xl">
      <h1 className="mb-6 text-2xl font-semibold">Profile</h1>

      <div className="flex items-center gap-4">
        <div className="grid h-20 w-20 place-items-center rounded-full text-xl font-bold text-[#0A0F2C]" style={{ background: accent.color }}>
          {initials}
        </div>
        <button type="button" className="flex items-center gap-2 rounded-lg border border-white/10 px-3 py-2 text-xs text-white/70 hover:bg-white/5">
          <Camera className="h-4 w-4" /> Upload avatar
        </button>
      </div>

      <form onSubmit={submit} className="mt-8 space-y-6">
        <div className="space-y-4">
          <Field label="Full name">
            <input value={name} onChange={(e) => setName(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-white/30" />
          </Field>
          <Field label="Email">
            <input value={user?.email || ""} readOnly className="w-full rounded-lg border border-white/10 bg-white/[0.02] px-3 py-2 text-sm text-white/60" />
          </Field>
        </div>

        <div className="space-y-4 border-t border-white/5 pt-6">
          <h2 className="text-sm font-semibold text-white/80">Change password</h2>
          <Field label="Current password">
            <input type="password" value={currentPw} onChange={(e) => setCurrentPw(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-white/30" />
          </Field>
          <Field label="New password">
            <input type="password" value={newPw} onChange={(e) => setNewPw(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-white/30" />
          </Field>
          <Field label="Confirm new password">
            <input type="password" value={confirmPw} onChange={(e) => setConfirmPw(e.target.value)} className="w-full rounded-lg border border-white/10 bg-white/[0.03] px-3 py-2 text-sm outline-none focus:border-white/30" />
          </Field>
        </div>

        {message && (
          <p className={`text-sm ${message.kind === "ok" ? "text-emerald-400" : "text-red-400"}`}>{message.text}</p>
        )}

        <button type="submit" disabled={saving} className="rounded-lg px-5 py-2.5 text-sm font-semibold text-[#0A0F2C] disabled:opacity-60" style={{ background: accent.color }}>
          {saving ? "Saving…" : "Save changes"}
        </button>
      </form>
    </div>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1 block text-xs uppercase tracking-wider text-white/50">{label}</span>
      {children}
    </label>
  );
}