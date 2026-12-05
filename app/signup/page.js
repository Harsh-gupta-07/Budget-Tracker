"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import AuthShell, { OrDivider } from "@/Components/AuthShell";
import DemoButton from "@/Components/DemoButton";
import FormField from "@/Components/ui/FormField";
import PasswordInput from "@/Components/ui/PasswordInput";
import Spinner from "@/Components/ui/Spinner";
import BackendGate from "@/Components/BackendGate";
import { isValidEmail, PASSWORD_RULES } from "@/lib/constants";

export default function SignupPage() {
  return (
    <BackendGate>
      <SignupForm />
    </BackendGate>
  );
}

function SignupForm() {
  const { user, loading, signup } = useAuth();
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(user.onboarded ? "/dashboard" : "/onboarding");
  }, [user, loading, router]);

  const passed = PASSWORD_RULES.filter((r) => r.test(password)).length;

  const submit = async (e) => {
    e.preventDefault();
    const next = {};
    if (!isValidEmail(email)) next.email = "Enter a valid email address.";
    if (passed < PASSWORD_RULES.length) next.password = "Your password doesn't meet all the requirements yet.";
    else if (password.length > 72) next.password = "Use at most 72 characters.";
    if (confirm !== password) next.confirm = "Passwords don't match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);
    try {
      await signup(email.trim(), password);
    } catch (err) {
      setErrors({ form: err.message });
      setSubmitting(false);
    }
  };

  if (loading || user) return <Spinner fullScreen />;

  return (
    <AuthShell>
      <h1 className="text-center text-2xl font-semibold">Create your account</h1>
      <p className="mb-6 mt-1 text-center text-sm text-muted">Free, and set up in under a minute</p>

      <form onSubmit={submit} className="space-y-4" noValidate>
        <FormField label="Email" htmlFor="email" error={errors.email}>
          <input
            id="email"
            type="email"
            autoComplete="email"
            className={`field ${errors.email ? "field-error" : ""}`}
            placeholder="you@example.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </FormField>
        <FormField label="Password" htmlFor="password" error={errors.password}>
          <PasswordInput id="password" value={password} onChange={setPassword} error={errors.password} autoComplete="new-password" />
          <ul className="mt-2 grid grid-cols-2 gap-x-3 gap-y-1 text-xs">
            {PASSWORD_RULES.map((r) => {
              const ok = r.test(password);
              return (
                <li key={r.label} className={ok ? "text-emerald-400" : "text-zinc-500"}>
                  {ok ? "✓" : "○"} {r.label}
                </li>
              );
            })}
          </ul>
        </FormField>
        <FormField label="Confirm password" htmlFor="confirm" error={errors.confirm}>
          <PasswordInput id="confirm" value={confirm} onChange={setConfirm} error={errors.confirm} autoComplete="new-password" />
        </FormField>
        {errors.form && (
          <p className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-sm text-red-300" role="alert">
            {errors.form}
          </p>
        )}
        <button className="btn-accent-solid w-full" disabled={submitting}>
          {submitting ? <span className="loading loading-spinner loading-sm" /> : "Create account"}
        </button>
      </form>

      <OrDivider />
      <DemoButton className="btn-quiet w-full">Just looking? Try a demo account</DemoButton>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Already have an account?{" "}
        <Link href="/login" className="text-accent hover:underline">
          Log in
        </Link>
      </p>
    </AuthShell>
  );
}
