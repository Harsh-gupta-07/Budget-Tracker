import Link from "next/link";
import Squares from "@/utils/Squares";
import { LogoMark } from "./ui/Icons";

export default function AuthShell({ children, wide = false }) {
  return (
    <div className="relative min-h-screen overflow-clip bg-black px-4 py-10 text-white">
      <div className="pointer-events-none fixed inset-0 opacity-60">
        <Squares speed={0.2} squareSize={40} direction="diagonal" borderColor="#333" hoverFillColor="#222" />
      </div>
      <div className="relative z-10 mx-auto flex min-h-[calc(100vh-5rem)] flex-col items-center justify-center">
        <Link href="/" className="mb-6 flex items-center gap-2">
          <LogoMark />
          <span className="text-lg font-semibold">Budget Tracker</span>
        </Link>
        <div className={`w-full ${wide ? "max-w-3xl" : "max-w-md"} rounded-2xl border border-line bg-panel/95 p-6 shadow-2xl backdrop-blur sm:p-8`}>
          {children}
        </div>
      </div>
    </div>
  );
}

export function OrDivider() {
  return (
    <div className="my-5 flex items-center gap-3 text-xs uppercase tracking-wide text-zinc-500">
      <span className="h-px flex-1 bg-line" />
      or
      <span className="h-px flex-1 bg-line" />
    </div>
  );
}
