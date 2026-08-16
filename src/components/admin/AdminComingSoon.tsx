/** Simple placeholder for admin sections not yet implemented. */
export function AdminComingSoon({ title }: { title: string }) {
  return (
    <div className="rounded-2xl border border-white/5 bg-white/[0.02] p-10 text-center">
      <h1 className="text-2xl font-semibold text-white">{title} — Coming Soon</h1>
      <p className="mt-2 text-sm text-white/50">This section is under development.</p>
    </div>
  );
}

export default AdminComingSoon;
