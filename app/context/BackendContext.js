"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";

// The API runs on a host that sleeps when idle (Render's free plan) and needs
// about a minute to wake. Before anything talks to it, poll /api/health until
// it answers, so a sleeping server reads as "waking up" rather than as
// "logged out" or a failed request.

const QUICK_MS = 1500; // Answered this fast: it was awake, show no wake screen.
const REQUEST_TIMEOUT_MS = 10_000;
const RETRY_DELAY_MS = 2_000;
const GIVE_UP_MS = 3 * 60_000;

const BackendContext = createContext(null);

export function useBackend() {
  const ctx = useContext(BackendContext);
  if (!ctx) throw new Error("useBackend must be used inside <BackendProvider>");
  return ctx;
}

async function ping() {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), REQUEST_TIMEOUT_MS);
  try {
    const res = await fetch("/api/health", { cache: "no-store", signal: controller.signal });
    return res.ok;
  } catch {
    return false;
  } finally {
    clearTimeout(timer);
  }
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export function BackendProvider({ children }) {
  // checking: first ping in flight · waking: server is slow, show the timer
  // ready: server answered · down: gave up after GIVE_UP_MS
  const [status, setStatus] = useState("checking");
  const [startedAt, setStartedAt] = useState(() => Date.now());
  const runId = useRef(0);
  const waiters = useRef([]);

  const markReady = useCallback(() => {
    setStatus("ready");
    waiters.current.forEach((resolve) => resolve());
    waiters.current = [];
  }, []);

  const check = useCallback(async () => {
    const id = ++runId.current;
    const start = Date.now();
    setStartedAt(start);
    setStatus("checking");

    // Show the wake screen if the first answer is slow, without waiting for it.
    const slowTimer = setTimeout(() => {
      if (runId.current === id) setStatus((s) => (s === "checking" ? "waking" : s));
    }, QUICK_MS);

    try {
      while (runId.current === id) {
        if (await ping()) return runId.current === id && markReady();
        if (runId.current !== id) return;
        setStatus("waking");
        if (Date.now() - start > GIVE_UP_MS) return setStatus("down");
        await sleep(RETRY_DELAY_MS);
      }
    } finally {
      clearTimeout(slowTimer);
    }
  }, [markReady]);

  useEffect(() => {
    check();
    return () => {
      runId.current++; // stop the loop on unmount
    };
  }, [check]);

  /** Resolves once the server is awake (immediately if it already is). */
  const whenReady = useCallback(
    () => (status === "ready" ? Promise.resolve() : new Promise((resolve) => waiters.current.push(resolve))),
    [status],
  );

  const value = useMemo(
    () => ({ status, ready: status === "ready", startedAt, retry: check, whenReady }),
    [status, startedAt, check, whenReady],
  );

  return <BackendContext.Provider value={value}>{children}</BackendContext.Provider>;
}
