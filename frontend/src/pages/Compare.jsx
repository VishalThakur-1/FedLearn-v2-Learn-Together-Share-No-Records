// Overlay several runs, e.g. similar vs different clinics, and compare with pooled training.
import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import HowToRead from "../components/HowToRead.jsx";
import MetricChart from "../components/MetricChart.jsx";
import Note from "../components/Note.jsx";
import PageHeader from "../components/PageHeader.jsx";
import useAsync from "../hooks/useAsync.js";
import { getExperiment, getExperiments } from "../services/api.js";
import { distShort, isActive, num, PALETTE, pct } from "../utils/format.js";

export default function Compare() {
  const [params, setParams] = useSearchParams();
  const [selected, setSelected] = useState(() => (params.get("ids") || "").split(",").filter(Boolean).map(Number));
  const { data: all } = useAsync(getExperiments, []);

  // keep the address bar in sync so the page can be bookmarked
  useEffect(() => { setParams(selected.length ? { ids: selected.join(",") } : {}, { replace: true }); }, [selected]);

  const key = selected.join(",");
  const { data: details } = useAsync(() => Promise.all(selected.map(getExperiment)), [key], 2000, (rows) => rows.some((e) => isActive(e.status)));
  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const exps = details || [];
  const label = (e) => `#${e.id} ${e.name}`;

  // one row per round: { round: 1, a12: accuracy of run 12, l12: loss of run 12, ... }
  const rows = useMemo(() => {
    const maxRound = Math.max(0, ...exps.map((e) => e.rounds.length));
    return Array.from({ length: maxRound }, (_, i) => {
      const row = { round: i + 1 };
      exps.forEach((e) => { const r = e.rounds[i]; if (r) { row[`a${e.id}`] = r.accuracy; row[`l${e.id}`] = r.loss; } });
      return row;
    });
  }, [details]);

  const accSeries = exps.map((e, i) => ({ key: `a${e.id}`, name: label(e), color: PALETTE[i % PALETTE.length] }));
  const lossSeries = exps.map((e, i) => ({ key: `l${e.id}`, name: label(e), color: PALETTE[i % PALETTE.length] }));
  const done = exps.filter((e) => e.status === "completed");
  const best = done.length > 1 ? [...done].sort((a, b) => b.final_accuracy - a.final_accuracy)[0] : null;
  const bars = done.filter((e) => e.central_accuracy != null).map((e) => ({ name: `#${e.id}`, "Learning together": e.final_accuracy, "Pooled records": e.central_accuracy }));

  return (
    <div className="space-y-6">
      <PageHeader title="Compare runs" subtitle="Tick two or more runs to draw them on the same chart. Try similar clinics against different clinics." />

      <section className="card">
        <h2 className="section-title mb-3">Choose runs</h2>
        {!all || all.length === 0 ? (
          <p className="text-sm text-ink-soft">No runs yet. Start a simulation first.</p>
        ) : (
          <div className="grid max-h-60 gap-x-6 gap-y-2 overflow-y-auto sm:grid-cols-2">
            {all.map((e) => (
              <label key={e.id} className="flex items-center gap-2.5 text-sm">
                <input type="checkbox" className="h-4 w-4 accent-[#0E8F7E]" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} />
                <span className="truncate font-semibold">#{e.id} {e.name}</span>
                <span className="whitespace-nowrap text-xs text-ink-faint">{distShort(e.distribution)}</span>
              </label>
            ))}
          </div>
        )}
      </section>

      {exps.length === 0 && all && all.length > 0 && <Note tone="blue">Pick at least one run above to see its chart.</Note>}

      {exps.length > 0 && (
        <>
          {best && <Note tone="teal" title="Best result">{label(best)} finished highest with {pct(best.final_accuracy)} accuracy.</Note>}
          <section className="grid gap-4 md:grid-cols-2">
            <div className="card">
              <h2 className="section-title">Accuracy</h2>
              <MetricChart data={rows} series={accSeries} domain={[0, 1]} yFormat={(v) => `${(v * 100).toFixed(0)}%`} />
              <HowToRead>Higher is better. A line that climbs faster and ends higher learned better. Runs with very different clinics usually climb more slowly.</HowToRead>
            </div>
            <div className="card">
              <h2 className="section-title">Loss</h2>
              <MetricChart data={rows} series={lossSeries} yFormat={(v) => Number(v).toFixed(2)} />
              <HowToRead>Lower is better. The line should fall as rounds pass.</HowToRead>
            </div>
          </section>

          {bars.length > 0 && (
            <section className="card">
              <h2 className="section-title">Learning together vs pooled records</h2>
              <ResponsiveContainer width="100%" height={240}>
                <BarChart data={bars} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E0E5EE" />
                  <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                  <YAxis domain={[0, 1]} tickFormatter={(v) => `${(v * 100).toFixed(0)}%`} width={44} tick={{ fontSize: 12 }} />
                  <Tooltip formatter={(v) => pct(v)} />
                  <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
                  <Bar dataKey="Learning together" fill="#0E8F7E" isAnimationActive={false} />
                  <Bar dataKey="Pooled records" fill="#D98A1C" isAnimationActive={false} />
                </BarChart>
              </ResponsiveContainer>
              <HowToRead>Teal is the federated result, amber is the model trained on all records pooled in one place. Federated learning is not guaranteed to win; it is valuable because the records never move.</HowToRead>
            </section>
          )}

          <section className="card overflow-x-auto">
            <h2 className="section-title mb-2">Final numbers</h2>
            <table className="w-full min-w-[520px] text-sm">
              <thead className="text-left text-ink-soft"><tr><th className="py-2">Run</th><th>Clinics</th><th>Patient mix</th><th>Accuracy</th><th>Loss</th><th>Pooled accuracy</th></tr></thead>
              <tbody className="divide-y divide-line">
                {exps.map((e) => (
                  <tr key={e.id}><td className="py-2 font-bold">{label(e)}</td><td>{e.n_clients}</td><td>{distShort(e.distribution)}</td>
                    <td>{pct(e.final_accuracy)}</td><td>{num(e.final_loss)}</td><td>{pct(e.central_accuracy)}</td></tr>
                ))}
              </tbody>
            </table>
          </section>
        </>
      )}
    </div>
  );
}
