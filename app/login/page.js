"use client";
import { Suspense, useEffect, useState } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import AuthShell, { OrDivider } from "@/Components/AuthShell";
import DemoButton from "@/Components/DemoButton";
import FormField from "@/Components/ui/FormField";
import PasswordInput from "@/Components/ui/PasswordInput";
import Spinner from "@/Components/ui/Spinner";
import BackendGate from "@/Components/BackendGate";
import { isValidEmail } from "@/lib/constants";

// Only follow same-site paths after login (never an absolute URL).
const safeNext = (next) => (next && next.startsWith("/") && !next.startsWith("//") ? next : "/dashboard");

function LoginForm() {
  const { user, loading, login } = useAuth();
  const router = useRouter();
  const next = safeNext(useSearchParams().get("next"));
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) router.replace(user.onboarded ? next : "/onboarding");
  }, [user, loading, router, next]);

  const submit = async (e) => {
    e.preventDefault();
    const nextErrors = {};
    if (!isValidEmail(email)) nextErrors.email = "Enter a valid email address.";
    if (!password) nextErrors.password = "Enter your password.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;

    setSubmitting(true);
    try {
      await login(email.trim(), password);
      // The effect above redirects once the user is set.
    } catch (err) {
      setErrors({ form: err.message });
      setSubmitting(false);
    }
  };

  if (loading || user) return <Spinner fullScreen />;

  return (
    <AuthShell>
      <h1 className="text-center text-2xl font-semibold">Welcome back</h1>
      <p className="mb-6 mt-1 text-center text-sm text-muted">Log in to your account</p>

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
          <PasswordInput id="password" value={password} onChange={setPassword} error={errors.password} />
        </FormField>
        {errors.form && (
          <p className="rounded-lg border border-red-500/40 bg-red-950/40 px-3 py-2 text-sm text-red-300" role="alert">
            {errors.form}
          </p>
        )}
        <button className="btn-accent-solid w-full" disabled={submitting}>
          {submitting ? <span className="loading loading-spinner loading-sm" /> : "Log in"}
        </button>
      </form>

      <OrDivider />
      <DemoButton className="btn-quiet w-full">Explore with a demo account</DemoButton>

      <p className="mt-6 text-center text-sm text-zinc-500">
        Don&apos;t have an account?{" "}
        <Link href="/signup" className="text-accent hover:underline">
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
}

export default function LoginPage() {
  return (
    <BackendGate>
      <Suspense fallback={<Spinner fullScreen />}>
        <LoginForm />
      </Suspense>
    </BackendGate>
  );
}
