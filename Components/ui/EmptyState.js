export default function EmptyState({ title, text, action }) {
  return (
    <div className="tile flex flex-col items-center justify-center gap-1 px-6 py-10 text-center">
      <p className="font-medium text-white">{title}</p>
      {text && <p className="text-sm text-zinc-500">{text}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
