"use client";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { LogoMark, LogoutIcon } from "./ui/Icons";

/** Top bar on small screens (the sidebar is hidden there). */
export default function Navbar() {
  const { user, logout } = useAuth();
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between border-b border-line bg-surface/95 px-4 py-3 backdrop-blur lg:hidden">
      <Link href="/dashboard" className="flex items-center gap-2">
        <LogoMark size={26} />
        <span className="font-semibold">Budget Tracker</span>
      </Link>
      <button onClick={() => logout()} className="btn btn-ghost btn-sm gap-1.5 text-red-400" aria-label="Log out">
        <LogoutIcon width={18} height={18} />
        <span className="text-xs">{user?.isDemo ? "Exit demo" : "Log out"}</span>
      </button>
    </header>
  );
}
