export function formatDate(timestamp) {
  const date = timestamp?.toDate?.();
  if (!date) return "Saving…";
  return date.toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
}
