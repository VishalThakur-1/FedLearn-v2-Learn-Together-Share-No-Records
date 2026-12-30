import { Info } from "lucide-react";

// A short "how to read this" line shown under every chart or table.
export default function HowToRead({ children }) {
  return (
    <p className="mt-3 flex gap-2 rounded-xl bg-azure-light/70 px-3 py-2 text-xs leading-relaxed text-ink-soft">
      <Info size={14} className="mt-0.5 shrink-0 text-azure" /> <span>{children}</span>
    </p>
  );
}
