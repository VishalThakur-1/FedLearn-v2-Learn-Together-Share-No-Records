// A coloured call-out box for explanations.
const tones = {
  teal: "bg-fed-light border-fed/30",
  amber: "bg-central-light border-central/30",
  blue: "bg-azure-light border-azure/25",
  rose: "bg-loss-light border-loss/30",
};

export default function Note({ tone = "blue", title, children, className = "" }) {
  return (
    <div className={`rounded-2xl border px-4 py-3 text-sm leading-relaxed ${tones[tone]} ${className}`}>
      {title && <div className="mb-1 font-extrabold">{title}</div>}
      <div className="text-ink-soft space-y-1.5">{children}</div>
    </div>
  );
}
