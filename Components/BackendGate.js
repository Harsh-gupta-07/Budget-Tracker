"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { useBackend } from "@/app/context/BackendContext";
import AuthShell from "./AuthShell";
import Spinner from "./ui/Spinner";

const EXPECTED_SECONDS = 60;

function WakeScreen() {
  const { startedAt } = useBackend();
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 250);
    return () => clearInterval(t);
  }, []);

  const elapsed = Math.max(0, (now - startedAt) / 1000);
  const left = Math.max(0, Math.ceil(EXPECTED_SECONDS - elapsed));
  // Fill to 95% over the expected time, then creep, so the bar never claims "done" early.
  const progress = elapsed < EXPECTED_SECONDS ? (elapsed / EXPECTED_SECONDS) * 95 : 95 + Math.min(4, (elapsed - EXPECTED_SECONDS) / 15);

  return (
    <AuthShell>
      <div className="text-center" role="status" aria-live="polite">
        <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-accent/15">
          <span className="loading loading-ring loading-lg text-accent" aria-hidden="true" />
        </div>
        <h1 className="text-2xl font-semibold">Waking up the server</h1>
        <p className="mx-auto mt-2 max-w-sm text-sm text-muted">
          Budget Tracker runs on a free server that sleeps when nobody is using it. Starting it back up takes about a minute.
        </p>

        <p className="mt-6 font-mono text-4xl font-semibold tabular-nums">
          {left > 0 ? `${Math.floor(left / 60)}:${String(left % 60).padStart(2, "0")}` : "Almost there"}
        </p>
        <div className="mx-auto mt-4 h-2 w-full overflow-hidden rounded-full bg-raised">
          <div className="h-full rounded-full bg-accent transition-[width] duration-300 ease-linear" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-3 text-xs text-zinc-500">
          {left > 0
            ? "You'll be taken in automatically as soon as it's ready."
            : `Taking a little longer than usual (${Math.round(elapsed)}s). Still trying…`}
        </p>
      </div>
    </AuthShell>
  );
}

function DownScreen() {
  const { retry } = useBackend();
  return (
    <AuthShell>
      <div className="text-center">
        <h1 className="text-2xl font-semibold">The server isn&apos;t responding</h1>
        <p className="mt-2 text-sm text-muted">It hasn&apos;t woken up after a few minutes. Try again, or come back a bit later.</p>
        <div className="mt-6 flex justify-center gap-2">
          <button className="btn-accent-solid" onClick={retry}>
            Try again
          </button>
          <Link href="/" className="btn-quiet">
            Home
          </Link>
        </div>
      </div>
    </AuthShell>
  );
}

/** Renders children only once the API is awake; shows a countdown while it wakes. */
export default function BackendGate({ children }) {
  const { status } = useBackend();
  if (status === "ready") return children;
  if (status === "waking") return <WakeScreen />;
  if (status === "down") return <DownScreen />;
  return <Spinner fullScreen />;
}
