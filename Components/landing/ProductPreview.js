// A static picture of the dashboard, built from markup so it stays crisp and light.
const CATS = [
  { name: "Groceries", icon: "basket", spent: 6420, budget: 9000 },
  { name: "Dining Out", icon: "fork-knife", spent: 5310, budget: 5000 },
  { name: "Transportation", icon: "car", spent: 1890, budget: 3500 },
];
const fmt = (n) => `₹${n.toLocaleString("en-IN")}`;

export default function ProductPreview() {
  return (
    <div className="relative">
      <div className="absolute -inset-6 -z-10 rounded-[2rem] bg-accent/10 blur-3xl" aria-hidden="true" />
      <div className="overflow-hidden rounded-2xl border border-line bg-panel shadow-2xl" role="img" aria-label="Preview of the Budget Tracker dashboard">
        <div className="flex items-center gap-1.5 border-b border-line px-4 py-3">
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="h-2.5 w-2.5 rounded-full bg-zinc-700" />
          <span className="ml-3 text-xs text-zinc-500">December 2026</span>
        </div>
        <div className="space-y-3 p-4">
          <div className="grid grid-cols-3 gap-3">
            {[
              ["Budget", fmt(30500), "text-white"],
              ["Spent", fmt(18740), "text-white"],
              ["Remaining", fmt(11760), "text-emerald-400"],
            ].map(([label, value, tone]) => (
              <div key={label} className="rounded-lg border border-line bg-surface p-3">
                <p className="text-[11px] text-zinc-500">{label}</p>
                <p className={`mt-1 font-mono text-sm font-semibold sm:text-base ${tone}`}>{value}</p>
              </div>
            ))}
          </div>
          {CATS.map((c) => {
            const pct = Math.round((c.spent / c.budget) * 100);
            const over = pct > 100;
            return (
              <div key={c.name} className={`rounded-lg border p-3 ${over ? "border-red-500/50 bg-red-950/30" : "border-line bg-surface"}`}>
                <div className="mb-2 flex items-center justify-between text-sm">
                  <span className="flex items-center gap-2">
                    <img src={`/${c.icon}.svg`} alt="" width={16} height={16} />
                    {c.name}
                  </span>
                  <span className={`text-xs ${over ? "text-red-400" : "text-zinc-400"}`}>
                    {fmt(c.spent)} / {fmt(c.budget)}
                  </span>
                </div>
                <div className="h-1.5 overflow-hidden rounded-full bg-raised">
                  <div className={`h-full rounded-full ${over ? "bg-red-500" : pct >= 80 ? "bg-amber-400" : "bg-accent"}`} style={{ width: `${Math.min(pct, 100)}%` }} />
                </div>
              </div>
            );
          })}
          <div className="flex items-center justify-between rounded-lg border border-amber-400/40 bg-amber-950/20 p-3 text-sm">
            <span>
              Electricity bill <span className="text-xs text-amber-300">· due in 3 days</span>
            </span>
            <span className="font-mono">₹1,850</span>
          </div>
        </div>
      </div>
    </div>
  );
}
