export const pct = (v) => (v == null ? "-" : `${(v * 100).toFixed(1)}%`);
export const num = (v, d = 3) => (v == null ? "-" : Number(v).toFixed(d));
export const secs = (v) =>
  v == null ? "-" : v < 60 ? `${v.toFixed(1)} s` : `${Math.floor(v / 60)} min ${Math.round(v % 60)} s`;
export const bytes = (b) => {
  if (b == null) return "-";
  if (b < 1024) return `${b} B`;
  if (b < 1024 * 1024) return `${(b / 1024).toFixed(1)} KB`;
  return `${(b / 1024 / 1024).toFixed(2)} MB`;
};
export const dateTime = (iso) => (iso ? new Date(iso).toLocaleString() : "-");
export const distLabel = (d) => (d === "iid" ? "Similar clinics (IID)" : "Different clinics (Non-IID)");
export const distShort = (d) => (d === "iid" ? "IID" : "Non-IID");
export const isActive = (status) => status === "queued" || status === "running";

// Colours for charts (the first two are the brand teal and amber).
export const PALETTE = ["#0E8F7E", "#D98A1C", "#6A5ACD", "#C8405B", "#2F80C9", "#7A9E2E"];
