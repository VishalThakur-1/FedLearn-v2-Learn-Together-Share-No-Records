// The home screen: what this app is, the idea in four steps, and your latest results.
import { Link } from "react-router-dom";
import { Activity, CheckCircle2, ChevronRight, Layers, Target } from "lucide-react";
import HowItWorks from "../components/HowItWorks.jsx";
import MetricChart from "../components/MetricChart.jsx";
import Note from "../components/Note.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import useAsync from "../hooks/useAsync.js";
import { getDashboard } from "../services/api.js";
import { distShort, isActive, pct } from "../utils/format.js";

export default function Home() {
  const { data, error, loading } = useAsync(getDashboard, [], 3000, (d) => d.recent.some((e) => isActive(e.status)));

  return (
    <div className="space-y-8">
      {/* hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-ink via-[#243068] to-fed p-6 text-white shadow-card sm:p-10">
        <div className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-white/5" />
        <div className="pointer-events-none absolute -bottom-24 right-24 h-56 w-56 rounded-full bg-white/5" />
        <div className="relative max-w-2xl">
          <span className="inline-block rounded-full bg-white/15 px-3 py-1 text-xs font-bold">Federated learning, explained by doing</span>
          <h1 className="mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
            Train a diabetes-risk model together, without sharing a single patient record
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-white/80 sm:text-base">
            Several clinics each keep their own patients private. They teach a shared model by exchanging only what it learned, never the records.
            Run it, watch it improve round by round, and see how it compares with pooling everything.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/new" className="btn-light !text-ink">Start a simulation <ChevronRight size={16} /></Link>
            <Link to="/history" className="btn border border-white/40 text-white hover:bg-white/10">See past runs</Link>
          </div>
        </div>
      </section>

      {/* idea in 4 steps */}
      <section>
        <h2 className="section-title mb-1">The idea in 4 steps</h2>
        <p className="mb-4 text-sm text-ink-soft">This is all that federated learning is. Everything else in the app just lets you run and watch it.</p>
        <HowItWorks />
        <Note tone="amber" className="mt-4" title="Is any real patient data involved?">
          <p>No. The app uses a public dataset of 442 patients that comes with a Python library. It cuts that dataset into piles and pretends each pile belongs to a different clinic. The clinics are Python objects running on this computer; the learning, however, is real.</p>
        </Note>
      </section>

      {/* numbers */}
      {error && <div className="card text-loss">{error}</div>}
      {loading && <p className="text-ink-soft">Loading...</p>}
      {data && (
        <>
          <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
            <StatCard icon={Activity} tone="blue" label="Simulations run" value={data.total_simulations} />
            <StatCard icon={CheckCircle2} tone="teal" label="Finished" value={data.completed_experiments} />
            <StatCard icon={Layers} tone="amber" label="Rounds trained" value={data.completed_rounds} />
            <StatCard icon={Target} tone="rose" label="Latest accuracy" value={pct(data.latest_accuracy)} hint={data.latest_experiment?.name} />
          </section>

          <section className="card">
            <h2 className="section-title">Your latest finished run</h2>
            {data.latest_experiment ? (
              <>
                <p className="mb-3 text-sm text-ink-soft">
                  <Link className="font-bold text-fed-dark hover:underline" to={`/simulations/${data.latest_experiment.id}`}>{data.latest_experiment.name}</Link>
                  {" "}- accuracy after each round (higher is better)
                </p>
                <MetricChart data={data.latest_rounds} domain={[0, 1]} yFormat={(v) => `${(v * 100).toFixed(0)}%`}
                  series={[{ key: "accuracy", name: "Accuracy", color: "#0E8F7E" }]} />
              </>
            ) : (
              <p className="mt-2 text-sm text-ink-soft">Nothing yet. Start a simulation and its learning curve will appear here.</p>
            )}
          </section>

          <section className="card">
            <h2 className="section-title mb-2">Recent runs</h2>
            {data.recent.length === 0 ? (
              <p className="text-sm text-ink-soft">No runs yet.</p>
            ) : (
              <ul className="divide-y divide-line">
                {data.recent.map((e) => (
                  <li key={e.id}>
                    <Link to={`/simulations/${e.id}`} className="flex flex-wrap items-center justify-between gap-2 py-3 hover:bg-paper/60 sm:px-2 rounded-lg">
                      <div className="min-w-0">
                        <div className="truncate font-bold">{e.name}</div>
                        <div className="text-xs text-ink-soft">{e.n_clients} clinics | {distShort(e.distribution)} | {e.dataset_name}</div>
                      </div>
                      <div className="flex items-center gap-3 text-sm font-bold">
                        <span>{pct(e.final_accuracy)}</span><StatusBadge status={e.status} />
                      </div>
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </section>
        </>
      )}
    </div>
  );
}
