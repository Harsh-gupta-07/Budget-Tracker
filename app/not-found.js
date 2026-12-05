import Link from "next/link";
import GlitchText from "@/utils/GlitchText";

export const metadata = { title: "Page not found" };

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-8 bg-black px-4 text-center">
      <GlitchText>404</GlitchText>
      <p className="text-zinc-400">This page doesn&apos;t exist.</p>
      <Link href="/" className="btn-accent-solid">
        Back to home
      </Link>
    </div>
  );
}
