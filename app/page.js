import Link from "next/link";
import LandingNav from "@/Components/landing/LandingNav";
import ProductPreview from "@/Components/landing/ProductPreview";
import DemoButton from "@/Components/DemoButton";
import { BellIcon, DashboardIcon, ReceiptIcon, WalletIcon, LogoMark } from "@/Components/ui/Icons";

const FEATURES = [
  {
    Icon: WalletIcon,
    title: "A budget for every category",
    text: "Set monthly limits for groceries, rent, travel or anything else. Progress bars turn amber near the limit and red when you go over.",
  },
  {
    Icon: ReceiptIcon,
    title: "Log expenses in seconds",
    text: "Amount, category, a note and the date. Search and filter later to find out exactly where the money went.",
  },
  {
    Icon: BellIcon,
    title: "Bills you won't forget",
    text: "Weekly, monthly or yearly reminders. Mark one paid and it's recorded as an expense and rolled to the next due date.",
  },
  {
    Icon: DashboardIcon,
    title: "Every month, side by side",
    text: "Budgets reset on the 1st automatically. Flip back to any past month to compare how you did.",
  },
];

const STEPS = [
  ["Create your categories", "Start from sensible defaults or make your own, and give each a monthly budget."],
  ["Add expenses as you go", "Record spending from your phone or laptop. Totals and charts update instantly."],
  ["Stay on track", "See what's left at a glance and get warned before a bill is due."],
];

export default function LandingPage() {
  return (
    <div className="min-h-screen overflow-x-clip bg-canvas text-white">
      <LandingNav />

      <main>
        <section className="mx-auto grid max-w-6xl items-center gap-12 px-4 pb-20 pt-14 sm:px-6 lg:grid-cols-2 lg:pt-24">
          <div>
            <p className="mb-4 inline-block rounded-full border border-line bg-surface px-3 py-1 text-xs text-zinc-400">
              Free personal budgeting
            </p>
            <h1 className="text-4xl font-semibold leading-tight tracking-tight sm:text-5xl">
              Know where your money goes, <span className="text-accent">before</span> the month runs out.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-zinc-400">
              Budget Tracker gives every spending category a monthly limit, keeps a clean log of your expenses and reminds you
              when bills are due.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="btn-accent-solid px-6 py-3 text-base">
                Create a free account
              </Link>
              <div>
                <DemoButton className="btn-quiet w-full px-6 py-3 text-base">Try the live demo</DemoButton>
              </div>
            </div>
            <p className="mt-3 text-xs text-zinc-500">The demo is a private sandbox with sample data. No sign-up needed.</p>
          </div>
          <ProductPreview />
        </section>

        <section id="features" className="border-t border-line/60 bg-panel/40">
          <div className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
            <h2 className="max-w-xl text-3xl font-semibold tracking-tight">Everything a monthly budget needs, nothing it doesn&apos;t</h2>
            <div className="mt-10 grid gap-4 sm:grid-cols-2">
              {FEATURES.map(({ Icon, title, text }) => (
                <div key={title} className="tile p-6">
                  <span className="mb-4 flex h-10 w-10 items-center justify-center rounded-lg bg-accent/15 text-accent">
                    <Icon />
                  </span>
                  <h3 className="font-semibold">{title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-6xl px-4 py-20 sm:px-6">
          <h2 className="text-3xl font-semibold tracking-tight">Up and running in a minute</h2>
          <ol className="mt-10 grid gap-8 md:grid-cols-3">
            {STEPS.map(([title, text], i) => (
              <li key={title}>
                <span className="font-mono text-sm text-accent">0{i + 1}</span>
                <h3 className="mt-2 font-semibold">{title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-zinc-400">{text}</p>
              </li>
            ))}
          </ol>
        </section>

        <section className="mx-auto max-w-6xl px-4 pb-24 sm:px-6">
          <div className="flex flex-col items-start justify-between gap-6 rounded-2xl border border-line bg-surface p-8 sm:p-10 md:flex-row md:items-center">
            <div>
              <h2 className="text-2xl font-semibold">Start this month on budget</h2>
              <p className="mt-2 text-zinc-400">Free, no card required. Delete your account and data any time.</p>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <Link href="/signup" className="btn-accent-solid px-6 py-3">
                Get started
              </Link>
              <div>
                <DemoButton className="btn-quiet w-full px-6 py-3">Try the demo</DemoButton>
              </div>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-line/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-3 px-4 py-6 text-sm text-zinc-500 sm:flex-row sm:px-6">
          <span className="flex items-center gap-2">
            <LogoMark size={20} /> Budget Tracker
          </span>
          <span>© {new Date().getFullYear()} Budget Tracker</span>
        </div>
      </footer>
    </div>
  );
}
