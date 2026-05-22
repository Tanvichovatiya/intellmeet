export default function Alert({ type = "error", message }) {
  if (!message) return null;
  const styles =
    type === "error"
      ? "border-red-800 bg-red-950/50 text-red-200"
      : "border-emerald-800 bg-emerald-950/50 text-emerald-200";
  return (
    <div className={`rounded-lg border px-4 py-3 text-sm ${styles}`} role="alert">
      {message}
    </div>
  );
}
