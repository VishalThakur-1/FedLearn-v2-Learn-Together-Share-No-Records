const tones = {
  teal: "bg-fed-light text-fed-dark",
  amber: "bg-central-light text-central",
  rose: "bg-loss-light text-loss",
  blue: "bg-azure-light text-azure",
};

export default function StatCard({ label, value, hint, icon: Icon, tone = "teal" }) {
  return (
    <div className="card !p-4 sm:!p-5">
      <div className="flex items-center gap-3">
        {Icon && <div className={`grid h-10 w-10 shrink-0 place-items-center rounded-xl ${tones[tone]}`}><Icon size={20} /></div>}
        <div className="min-w-0">
          <div className="text-xs font-semibold text-ink-soft sm:text-sm">{label}</div>
          <div className="truncate text-xl font-extrabold sm:text-2xl">{value}</div>
        </div>
      </div>
      {hint && <div className="mt-2 text-xs text-ink-faint">{hint}</div>}
    </div>
  );
}
