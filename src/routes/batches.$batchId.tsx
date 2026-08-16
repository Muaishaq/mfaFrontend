import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useAuth } from "@/context/AuthContext";
import api from "@/services/api";
import { ArrowLeft, CheckCircle2, Loader2 } from "lucide-react";

interface FormField {
  id: string;
  label: string;
  type: "text" | "textarea" | "select" | "number" | "checkbox";
  placeholder?: string;
  required: boolean;
  options?: string[];
  order: number;
}

interface Batch {
  id: string;
  name: string;
  academy: "forex" | "tech";
  description?: string;
  form_schema: FormField[];
}

export const Route = createFileRoute("/batches/$batchId")({
  component: BatchApplicationPage,
});

function BatchApplicationPage() {
  const { batchId } = Route.useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [batch, setBatch] = useState<Batch | null>(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState<Record<string, any>>({});

  const isTech = batch?.academy === "tech";
  const accent = isTech ? "#00CFFF" : "#C9A84C";

  useEffect(() => {
    if (!user) {
      navigate({ to: isTech ? "/tech/login" : "/forex/login" });
      return;
    }

    const fetchBatch = async () => {
      try {
        const res = await api.get(`/batches/${batchId}`);
        setBatch(res.data?.data?.batch);
      } catch (e: any) {
        setError(e.response?.data?.message || "Failed to load batch details");
      } finally {
        setLoading(false);
      }
    };

    fetchBatch();
  }, [batchId, user, navigate, isTech]);

  const handleFieldChange = (fieldId: string, value: any) => {
    setFormData((prev) => ({ ...prev, [fieldId]: value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Validate required fields
    if (batch?.form_schema) {
      for (const field of batch.form_schema) {
        if (field.required && !formData[field.id]) {
          setError(`${field.label} is required`);
          setSubmitting(false);
          return;
        }
      }
    }

    try {
      await api.post(`/batches/${batchId}/enroll`, { form_data: formData });
      setSuccess(true);
      setTimeout(() => {
        navigate({ to: "/dashboard" });
      }, 2000);
    } catch (e: any) {
      setError(e.response?.data?.message || "Failed to submit application");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center">
        <Loader2 className="h-8 w-8 animate-spin text-white/50" />
      </div>
    );
  }

  if (error && !batch) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-white/60 mb-4">{error}</p>
          <button
            onClick={() => navigate({ to: isTech ? "/tech" : "/forex" })}
            className="px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ backgroundColor: accent, color: "#0A0F2C" }}
          >
            Go Back
          </button>
        </div>
      </div>
    );
  }

  if (success) {
    return (
      <div className="min-h-screen bg-background text-foreground flex items-center justify-center px-6">
        <div className="text-center">
          <CheckCircle2 className="h-16 w-16 mx-auto mb-4 text-green-500" />
          <h2 className="text-2xl font-bold text-white mb-2">Application Submitted!</h2>
          <p className="text-white/60 mb-4">
            Your application has been submitted and is awaiting approval.
          </p>
          <p className="text-white/40 text-sm">Redirecting to dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-2xl px-6 pt-32 pb-24">
        <button
          onClick={() => navigate({ to: isTech ? "/tech" : "/forex" })}
          className="flex items-center gap-2 text-sm text-white/60 hover:text-white mb-8 transition-colors"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to {isTech ? "Tech" : "Forex"} Academy
        </button>

        <div className="mb-8">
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
          <h1 className="mt-4 text-3xl font-bold text-white">{batch?.name}</h1>
          {batch?.description && (
            <p className="mt-2 text-white/60">{batch.description}</p>
          )}
        </div>

        {error && (
          <div className="mb-6 p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-red-400 text-sm">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-6">
          {batch?.form_schema
            ?.sort((a, b) => a.order - b.order)
            .map((field) => (
              <div key={field.id}>
                <label className="block text-sm font-medium text-white mb-2">
                  {field.label}
                  {field.required && <span className="text-red-400 ml-1">*</span>}
                </label>

                {field.type === "text" && (
                  <input
                    type="text"
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-colors"
                  />
                )}

                {field.type === "textarea" && (
                  <textarea
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    rows={4}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-colors resize-none"
                  />
                )}

                {field.type === "number" && (
                  <input
                    type="number"
                    placeholder={field.placeholder || `Enter ${field.label.toLowerCase()}`}
                    value={formData[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white placeholder:text-white/40 focus:outline-none focus:border-white/30 transition-colors"
                  />
                )}

                {field.type === "select" && (
                  <select
                    value={formData[field.id] || ""}
                    onChange={(e) => handleFieldChange(field.id, e.target.value)}
                    required={field.required}
                    className="w-full px-4 py-3 rounded-xl bg-white/5 border border-white/10 text-white focus:outline-none focus:border-white/30 transition-colors"
                  >
                    <option value="">Select an option</option>
                    {field.options?.map((option) => (
                      <option key={option} value={option}>
                        {option}
                      </option>
                    ))}
                  </select>
                )}

                {field.type === "checkbox" && (
                  <label className="flex items-center gap-3 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData[field.id] || false}
                      onChange={(e) => handleFieldChange(field.id, e.target.checked)}
                      required={field.required}
                      className="w-5 h-5 rounded border-white/20 bg-white/5 text-white focus:ring-offset-0 focus:ring-0"
                      style={{ accentColor: accent }}
                    />
                    <span className="text-sm text-white/60">
                      {field.placeholder || "I agree to this"}
                    </span>
                  </label>
                )}
              </div>
            ))}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3 rounded-xl font-semibold text-sm transition-opacity hover:opacity-90 disabled:opacity-50 flex items-center justify-center gap-2"
            style={{ backgroundColor: accent, color: "#0A0F2C" }}
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Application"
            )}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/40">
          Your application will be reviewed by the academy team. You'll receive a notification once a decision is made.
        </p>
      </div>
    </div>
  );
}
