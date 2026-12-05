"use client";
import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "../context/AuthContext";
import { BudgetProvider, useBudget } from "../context/BudgetContext";
import LayoutWrapper from "@/Components/LayoutWrapper";
import Spinner from "@/Components/ui/Spinner";
import BackendGate from "@/Components/BackendGate";

function BudgetGate({ children }) {
  const { loading, error, refresh } = useBudget();
  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Spinner />
      </div>
    );
  }
  if (error) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 px-6 text-center">
        <p className="text-zinc-300">Couldn&apos;t load your budget: {error}</p>
        <button className="btn-quiet" onClick={refresh}>
          Try again
        </button>
      </div>
    );
  }
  return children;
}

// One auth guard for every dashboard page. It waits for the session check to
// finish, so a page refresh no longer bounces signed-in users to /login.
export default function DashboardLayout({ children }) {
  return (
    <BackendGate>
      <DashboardShell>{children}</DashboardShell>
    </BackendGate>
  );
}

function DashboardShell({ children }) {
  const { user, loading } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (loading) return;
    if (!user) router.replace(`/login?next=${encodeURIComponent(pathname)}`);
    else if (!user.onboarded) router.replace("/onboarding");
  }, [user, loading, router, pathname]);

  if (loading || !user || !user.onboarded) return <Spinner fullScreen />;

  return (
    <BudgetProvider>
      <LayoutWrapper>
        <BudgetGate>{children}</BudgetGate>
      </LayoutWrapper>
    </BudgetProvider>
  );
}
