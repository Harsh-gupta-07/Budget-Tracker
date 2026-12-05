export default function Final() {
  return (
    <div className="py-6 text-center">
      <div className="mx-auto mb-6 flex h-20 w-20 items-center justify-center rounded-full bg-accent/15">
        <svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="#459df5" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M21.801 10A10 10 0 1 1 17 3.335" />
          <path d="m9 11 3 3L22 4" />
        </svg>
      </div>
      <h2 className="text-2xl font-semibold">You&apos;re all set</h2>
      <p className="mx-auto mt-2 max-w-md text-muted">
        Your budget is ready. Log your first expense from the dashboard, and add reminders for the bills you pay every month.
      </p>
    </div>
  );
}
