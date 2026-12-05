"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useAuth } from "@/app/context/AuthContext";
import { LogoMark, LogoutIcon } from "./ui/Icons";
import { NAV_ITEMS } from "./nav";

export default function Sidebar() {
  const pathname = usePathname();
  const { user, logout } = useAuth();

  return (
    <aside className="fixed inset-y-0 left-0 z-20 hidden w-64 flex-col border-r border-line bg-surface lg:flex">
      <Link href="/dashboard" className="flex items-center gap-2.5 border-b border-line px-6 py-5">
        <LogoMark />
        <span className="text-lg font-semibold">Budget Tracker</span>
      </Link>
      <nav className="flex-1 space-y-1 px-3 py-4" aria-label="Main">
        {NAV_ITEMS.map(({ href, label, Icon }) => {
          const active = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
                active ? "bg-accent/15 text-accent" : "text-zinc-400 hover:bg-raised hover:text-white"
              }`}
            >
              <Icon />
              {label}
            </Link>
          );
        })}
      </nav>
      <div className="border-t border-line p-4">
        <p className="mb-3 truncate px-1 text-xs text-zinc-500" title={user?.email}>
          {user?.isDemo ? "Demo account" : user?.email}
        </p>
        <button onClick={() => logout()} className="btn-quiet w-full text-red-400">
          <LogoutIcon width={18} height={18} />
          {user?.isDemo ? "Exit demo" : "Log out"}
        </button>
      </div>
    </aside>
  );
}
