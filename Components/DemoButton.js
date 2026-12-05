"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { useBackend } from "@/app/context/BackendContext";

/** Starts a private demo account filled with sample data. */
export default function DemoButton({ className = "btn-quiet", children = "Try the demo", onError }) {
  const { user, startDemo } = useAuth();
  const { ready, whenReady } = useBackend();
  const [waiting, setWaiting] = useState(false);
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const start = async () => {
    // Already signed in: don't swap the real session for a demo one.
    if (user) return router.push("/dashboard");
    setBusy(true);
    setError(null);
    try {
      if (!ready) {
        // The landing page renders without the server; wait for it to wake.
        setWaiting(true);
        await whenReady();
        setWaiting(false);
      }
      await startDemo();
      router.push("/dashboard");
    } catch (err) {
      setError(err.message);
      onError?.(err.message);
      setBusy(false);
    }
  };

  return (
    <>
      <button type="button" className={className} onClick={start} disabled={busy}>
        {busy ? (
          <>
            <span className="loading loading-spinner loading-sm" />
            {waiting && <span>Waking the server, about a minute…</span>}
          </>
        ) : (
          children
        )}
      </button>
      {error && !onError && <p className="mt-2 text-sm text-red-400">{error}</p>}
    </>
  );
}
