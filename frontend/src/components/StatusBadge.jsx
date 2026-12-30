const styles = {
  queued: "bg-paper text-ink-soft",
  running: "bg-central-light text-central",
  completed: "bg-fed-light text-fed-dark",
  failed: "bg-loss-light text-loss",
};
const words = { queued: "Waiting", running: "Running", completed: "Finished", failed: "Failed" };

export default function StatusBadge({ status }) {
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-bold ${styles[status] || styles.queued}`}>
      <span className={`h-1.5 w-1.5 rounded-full bg-current ${status === "running" ? "animate-pulse" : ""}`} />
      {words[status] || status}
    </span>
  );
}
