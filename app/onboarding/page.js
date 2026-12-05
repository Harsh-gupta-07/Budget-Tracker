"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { useAuth } from "../context/AuthContext";
import AuthShell from "@/Components/AuthShell";
import Info from "@/Components/Info";
import Setup, { STARTER_CATEGORIES, validateSetup } from "@/Components/Setup";
import Final from "@/Components/Final";
import Spinner from "@/Components/ui/Spinner";
import BackendGate from "@/Components/BackendGate";
import { api } from "@/lib/api";

const STEPS = ["How it works", "Budget", "Done"];

export default function OnboardingPage() {
  return (
    <BackendGate>
      <Onboarding />
    </BackendGate>
  );
}

function Onboarding() {
  const { user, loading, markOnboarded } = useAuth();
  const router = useRouter();
  const [step, setStep] = useState(0);
  const [rows, setRows] = useState(STARTER_CATEGORIES);
  const [error, setError] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace("/login");
    // Already set up (and not just finishing here): go to the dashboard.
    else if (user.onboarded && step !== 2) router.replace("/dashboard");
  }, [user, loading, router, step]);

  const saveBudget = async () => {
    const problem = validateSetup(rows);
    if (problem) return setError(problem);
    setError(null);
    setSaving(true);
    try {
      await api.post("/categories/setup", {
        categories: rows.map((r) => ({ name: r.name.trim(), icon: r.icon, budget: Number(r.budget) })),
      });
      setStep(2);
      markOnboarded();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || !user || (user.onboarded && step !== 2)) return <Spinner fullScreen />;

  return (
    <AuthShell wide>
      <ol className="mb-6 flex items-center justify-center gap-2 text-xs" aria-label="Progress">
        {STEPS.map((label, i) => (
          <li key={label} className="flex items-center gap-2">
            <span
              className={`flex h-6 w-6 items-center justify-center rounded-full ${
                i <= step ? "bg-accent text-black" : "bg-raised text-zinc-500"
              }`}
            >
              {i + 1}
            </span>
            <span className={i === step ? "text-white" : "text-zinc-500"}>{label}</span>
            {i < STEPS.length - 1 && <span className="mx-1 h-px w-6 bg-line" />}
          </li>
        ))}
      </ol>

      <AnimatePresence mode="wait">
        <motion.div
          key={step}
          initial={{ opacity: 0, x: 30 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -30 }}
          transition={{ duration: 0.2 }}
        >
          {step === 0 && <Info />}
          {step === 1 && <Setup rows={rows} setRows={setRows} error={error} />}
          {step === 2 && <Final />}
        </motion.div>
      </AnimatePresence>

      <div className="mt-6 flex justify-between border-t border-line pt-5">
        {step === 1 ? (
          <button className="btn-quiet" onClick={() => setStep(0)} disabled={saving}>
            Back
          </button>
        ) : (
          <span />
        )}
        {step === 0 && (
          <button className="btn-accent-solid" onClick={() => setStep(1)}>
            Next
          </button>
        )}
        {step === 1 && (
          <button className="btn-accent-solid" onClick={saveBudget} disabled={saving}>
            {saving ? <span className="loading loading-spinner loading-sm" /> : "Save budget"}
          </button>
        )}
        {step === 2 && (
          <button className="btn-accent-solid" onClick={() => router.replace("/dashboard")}>
            Go to dashboard
          </button>
        )}
      </div>
    </AuthShell>
  );
}
