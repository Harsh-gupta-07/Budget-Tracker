"use client";
import Link from "next/link";
import { useAuth } from "@/app/context/AuthContext";
import { LogoMark } from "../ui/Icons";

export default function LandingNav() {
  const { user, loading } = useAuth();
  return (
    <header className="sticky top-0 z-40 border-b border-line/60 bg-canvas/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6">
        <Link href="/" className="flex items-center gap-2">
          <LogoMark />
          <span className="font-semibold">Budget Tracker</span>
        </Link>
        <nav className="flex items-center gap-2 text-sm">
          <a href="#features" className="hidden px-3 py-2 text-zinc-400 hover:text-white sm:block">
            Features
          </a>
          <a href="#how" className="hidden px-3 py-2 text-zinc-400 hover:text-white sm:block">
            How it works
          </a>
          {!loading && user ? (
            <Link href="/dashboard" className="btn-accent-solid py-2">
              Open dashboard
            </Link>
          ) : (
            <>
              <Link href="/login" className="px-3 py-2 text-zinc-300 hover:text-white">
                Log in
              </Link>
              <Link href="/signup" className="btn-accent-solid py-2">
                Sign up
              </Link>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
