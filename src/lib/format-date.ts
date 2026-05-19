export function formatDisplayDate(dateStr: string | null, fallback = "Date TBD"): string {
  if (!dateStr) return fallback;
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(y, m - 1, d).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}
