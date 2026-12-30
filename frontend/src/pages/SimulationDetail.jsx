// One simulation: live progress while it runs, then plain-English results.
import { Link, useParams } from "react-router-dom";
import { Download, GitCompare } from "lucide-react";
import ClassDistribution from "../components/ClassDistribution.jsx";
import ClientNetwork from "../components/ClientNetwork.jsx";
import HowToRead from "../components/HowToRead.jsx";
import MetricChart from "../components/MetricChart.jsx";
import Note from "../components/Note.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatCard from "../components/StatCard.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import useAsync from "../hooks/useAsync.js";
import { exportUrl, getSimulation, getSimulationMetrics } from "../services/api.js";
import { accuracyMeaning, resultSentence } from "../utils/explain.js";
import { bytes, distLabel, isActive, num, pct, secs } from "../utils/format.js";
import { Clock, Lock, Send, Target } from "lucide-react";

const loadBoth = (id) => async () => {
  const [sim, metrics] = await Promise.all([getSimulation(id), getSimulationMetrics(id)]);
  return { sim, metrics };
};

function statusLine(sim) {
  if (sim.status === "queued") return "Waiting for its turn (only one simulation trains at a time)...";
  if (sim.status === "running")
    return `Round ${Math.min(sim.current_round + 1, sim.total_rounds)} of ${sim.total_rounds}: the clinics are training on their own patients, then the server averages their models.`;
  if (sim.status === "completed") return "All rounds finished.";
  return "Stopped because of an error.";
}

export default function SimulationDetail() {
  const { id } = useParams();
  // Ask the backend for progress every 1.5 s while the simulation is waiting/running.
  const { data, error, loading } = useAsync(loadBoth(id), [id], 1500, (d) => isActive(d.sim.status));

  if (loading) return <p className="text-ink-soft">Loading...</p>;
  if (error && !data) return <Note tone="rose" title="Could not load this run">{error}</Note>;

  const { sim, metrics } = data;
  const { rounds, clients } = metrics;
  const last = rounds[rounds.length - 1];
  const running = sim.status === "running";
  const cfg = sim.config;
  const progress = Math.round((sim.current_round / sim.total_rounds) * 100);

  const lastRoundNo = clients.length ? Math.max(...clients.map((c) => c.round)) : 0;
  const latestClients = clients.filter((c) => c.round === lastRoundNo);

  return (
    <div className="space-y-6">
      <PageHeader title={sim.name}
        subtitle={`${sim.dataset_name} | ${sim.n_clients} clinics | ${distLabel(sim.distribution)} | seed ${cfg.seed}`}>
        <StatusBadge status={sim.status} />
        <Link to={`/compare?ids=${sim.id}`} className="btn-ghost"><GitCompare size={16} /> Compare</Link>
        <a href={exportUrl(sim.id)} className="btn-ghost"><Download size={16} /> Download CSV</a>
      </PageHeader>

      {sim.status === "failed" && <Note tone="rose" title="This simulation failed">{sim.error}</Note>}

      {/* progress */}
      <section className="card">
        <div className="mb-2 flex justify-between text-sm font-bold">
          <span>Round {sim.current_round} of {sim.total_rounds}</span><span>{progress}%</span>
        </div>
        <div className="h-3 overflow-hidden rounded-full bg-paper">
          <div className="h-full rounded-full bg-gradient-to-r from-fed to-[#35c2ad] transition-all duration-500" style={{ width: `${progress}%` }} />
        </div>
        <p className="mt-2 text-sm text-ink-soft">{statusLine(sim)}</p>
      </section>

      {/* plain-English result */}
      {sim.status === "completed" && (
        <Note tone="teal" title="In plain English">
          {resultSentence(sim).map((t, i) => <p key={i}>{t}</p>)}
        </Note>
      )}

      {/* picture + numbers */}
      <section className="grid gap-4 lg:grid-cols-5">
        <div className="card lg:col-span-3">
          <h2 className="section-title">The clinics and the server</h2>
          <ClientNetwork partition={sim.partition} latestClients={latestClients} running={running} />
          <HowToRead>Each circle is a clinic; bigger means more patients. The moving dashes show a round in progress. Only the model's numbers travel to the server, never patient records.</HowToRead>
        </div>
        <div className="grid grid-cols-2 content-start gap-3 lg:col-span-2 lg:grid-cols-1">
          <StatCard icon={Target} tone="teal" label="Accuracy now" value={pct(last?.accuracy)} hint="on test patients nobody trained on" />
          <StatCard icon={Send} tone="blue" label="Data sent to the server" value={bytes(sim.total_comm_bytes)} hint="model numbers only" />
          <StatCard icon={Lock} tone="amber" label="Patient records shared" value="0" hint="they never leave the clinic" />
          <StatCard icon={Clock} tone="rose" label="Training time" value={secs(sim.duration_sec ?? rounds.reduce((s, r) => s + r.duration_sec, 0))} />
        </div>
      </section>

      {/* charts */}
      <section className="grid gap-4 md:grid-cols-2">
        <div className="card">
          <h2 className="section-title">Accuracy</h2>
          <MetricChart data={rounds} domain={[0, 1]} yFormat={(v) => `${(v * 100).toFixed(0)}%`}
            series={[{ key: "accuracy", name: "Accuracy", color: "#0E8F7E" }]} />
          <HowToRead>{accuracyMeaning(sim)} The line should rise and then level off. A bumpy line usually means the clinics' patients are very different.</HowToRead>
        </div>
        <div className="card">
          <h2 className="section-title">Loss (mistakes)</h2>
          <MetricChart data={rounds} yFormat={(v) => Number(v).toFixed(2)}
            series={[{ key: "loss", name: "Loss", color: "#C8405B" }]} />
          <HowToRead>Loss measures how wrong and how confident the predictions are. Lower is better, so this line should go down. If it goes up, the learning rate may be too high.</HowToRead>
        </div>
      </section>

      <section className="card">
        <h2 className="section-title">Which patients does each clinic hold?</h2>
        <ClassDistribution partition={sim.partition} />
        <HowToRead>Each bar is one clinic, split by risk group. If the bars look alike, the clinics are similar (IID). If they look very different, the clinics are different (Non-IID), which makes learning together harder.</HowToRead>
      </section>

      {/* centralized comparison */}
      {sim.central_accuracy != null && (
        <section className="card">
          <h2 className="section-title">Learning together vs pooling all records</h2>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px] text-sm">
              <thead className="text-left text-ink-soft">
                <tr><th className="py-2">&nbsp;</th><th className="text-central">Pooled records</th><th className="text-fed-dark">Learning together</th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                <tr><td className="py-2 font-bold">Accuracy</td><td>{pct(sim.central_accuracy)}</td><td>{pct(sim.final_accuracy)}</td></tr>
                <tr><td className="py-2 font-bold">Loss</td><td>{num(sim.central_loss)}</td><td>{num(sim.final_loss)}</td></tr>
                <tr><td className="py-2 font-bold">Training time</td><td>{secs(sim.central_duration_sec)}</td><td>{secs(sim.duration_sec)}</td></tr>
                <tr><td className="py-2 font-bold">Where the records are</td><td>Copied into one place</td><td>Stay in each clinic</td></tr>
              </tbody>
            </table>
          </div>
          <HowToRead>Pooling is the usual way to train, and it is the reference. Learning together is often close and sometimes a little lower, especially when clinics are very different. What you gain is that no record is ever copied.</HowToRead>
        </section>
      )}

      {/* details */}
      <details className="card">
        <summary className="cursor-pointer section-title">Round-by-round numbers</summary>
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[480px] text-sm">
            <thead className="text-left text-ink-soft"><tr><th className="py-2">Round</th><th>Accuracy</th><th>Loss</th><th>F1</th><th>Time</th><th>Data sent</th></tr></thead>
            <tbody className="divide-y divide-line">
              {rounds.map((r) => (
                <tr key={r.round}><td className="py-2">{r.round}</td><td>{pct(r.accuracy)}</td><td>{num(r.loss)}</td><td>{num(r.f1)}</td><td>{secs(r.duration_sec)}</td><td>{bytes(r.comm_bytes)}</td></tr>
              ))}
            </tbody>
          </table>
        </div>
        <HowToRead>F1 is one score that balances two things: how many flagged patients were truly high risk (precision) and how many truly high-risk patients were found (recall). 1.0 is perfect.</HowToRead>
      </details>

      <details className="card">
        <summary className="cursor-pointer section-title">Settings used</summary>
        <dl className="mt-3 grid grid-cols-2 gap-x-4 gap-y-3 text-sm md:grid-cols-4">
          {[
            ["Clinics", cfg.n_clients], ["Rounds", cfg.rounds], ["Practice passes", cfg.local_epochs], ["Batch size", cfg.batch_size],
            ["Learning rate", cfg.learning_rate], ["Patient mix", distLabel(cfg.distribution)],
            ["Alpha", cfg.distribution === "non_iid" ? cfg.non_iid_alpha : "-"], ["Seed", cfg.seed],
          ].map(([k, v]) => (
            <div key={k}><dt className="text-ink-soft">{k}</dt><dd className="font-bold">{v}</dd></div>
          ))}
        </dl>
      </details>
    </div>
  );
}
