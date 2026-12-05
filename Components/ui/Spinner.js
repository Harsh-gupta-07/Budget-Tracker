export default function Spinner({ fullScreen = false }) {
  const spinner = <span className="loading loading-spinner loading-md text-accent" aria-label="Loading" />;
  if (!fullScreen) return spinner;
  return <div className="flex min-h-screen items-center justify-center bg-canvas">{spinner}</div>;
}
