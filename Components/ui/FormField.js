export default function FormField({ label, htmlFor, error, hint, children }) {
  return (
    <div>
      {label && (
        <label className="label-text-sm" htmlFor={htmlFor}>
          {label}
        </label>
      )}
      {children}
      {error ? (
        <p className="mt-1 text-xs text-red-400">{error}</p>
      ) : (
        hint && <p className="mt-1 text-xs text-zinc-500">{hint}</p>
      )}
    </div>
  );
}
