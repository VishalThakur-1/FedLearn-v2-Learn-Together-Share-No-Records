// One form input with its explanation underneath.
// Every setting in the app uses this, so every box tells you:
//   What it is  /  What to enter  /  Tip      (+ optional "Quick pick" buttons)
import { AlertCircle, Info } from "lucide-react";

export default function Field({ label, htmlFor, what, enter, tip, chips, onPick, error, showHelp = true, className = "", children }) {
  return (
    <div className={className}>
      <label htmlFor={htmlFor} className="label">{label}</label>
      {children}
      {error && (
        <p className="mt-1.5 flex items-center gap-1.5 text-xs font-semibold text-loss">
          <AlertCircle size={14} /> {error}
        </p>
      )}
      {chips && (
        <div className="mt-2 flex flex-wrap items-center gap-1.5">
          <span className="text-xs text-ink-faint">Quick pick:</span>
          {chips.map((c) => (
            <button type="button" key={String(c)} onClick={() => onPick(c)} className="chip">{c}</button>
          ))}
        </div>
      )}
      {showHelp && (what || enter || tip) && (
        <div className="mt-2 space-y-1 rounded-xl border border-azure/15 bg-azure-light/70 px-3 py-2.5 text-xs leading-relaxed text-ink-soft">
          {what && <p className="flex gap-2"><Info size={14} className="mt-0.5 shrink-0 text-azure" /><span><b className="text-ink">What it is:</b> {what}</span></p>}
          {enter && <p className="pl-6"><b className="text-ink">What to enter:</b> {enter}</p>}
          {tip && <p className="pl-6"><b className="text-ink">Tip:</b> {tip}</p>}
        </div>
      )}
    </div>
  );
}
