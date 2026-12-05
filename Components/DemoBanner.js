"use client";
import { useAuth } from "@/app/context/AuthContext";

export default function DemoBanner() {
  const { user, logout } = useAuth();
  if (!user?.isDemo) return null;
  return (
    <div className="flex flex-col items-start gap-2 border-b border-accent/30 bg-accent/10 px-5 py-2.5 text-sm sm:flex-row sm:items-center sm:justify-between lg:px-10">
      <p className="text-zinc-200">
        You&apos;re exploring a <strong>demo account</strong> with sample data. Changes are private and it&apos;s deleted after 24 hours.
      </p>
      <button onClick={() => logout("/signup")} className="shrink-0 font-medium text-accent hover:underline">
        Create a real account →
      </button>
    </div>
  );
}
