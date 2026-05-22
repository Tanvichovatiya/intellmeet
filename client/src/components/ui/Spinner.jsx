export default function Spinner({ className = "h-8 w-8" }) {
  return (
    <div
      className={`${className} animate-spin rounded-full border-2 border-slate-600 border-t-brand-500`}
      role="status"
      aria-label="Loading"
    />
  );
}
