// The settings form. EVERY box has: what it is, what to enter, and a tip.
import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff, GitCompare, Play } from "lucide-react";
import Field from "../components/Field.jsx";
import Note from "../components/Note.jsx";
import PageHeader from "../components/PageHeader.jsx";
import useAsync from "../hooks/useAsync.js";
import { createSimulation, errMsg, getDatasets } from "../services/api.js";

const DEFAULTS = {
  name: "My first experiment",
  dataset: "diabetes_2",
  n_clients: 5,
  rounds: 10,
  local_epochs: 2,
  batch_size: 16,
  learning_rate: 0.05,
  distribution: "iid",
  non_iid_alpha: 0.5,
  seed: 42,
  run_centralized: true,
};

const PRESETS = [
  { title: "Easy demo", text: "5 clinics with similar patients. Smooth and quick.",
    values: { name: "Easy demo", n_clients: 5, rounds: 10, local_epochs: 2, distribution: "iid", dataset: "diabetes_2" } },
  { title: "Hard mode", text: "5 clinics with very different patients (Non-IID).",
    values: { name: "Hard mode", n_clients: 5, rounds: 15, local_epochs: 2, distribution: "non_iid", non_iid_alpha: 0.1, dataset: "diabetes_2" } },
  { title: "3 risk levels", text: "A harder question: Low, Medium or High risk.",
    values: { name: "Three risk levels", n_clients: 5, rounds: 15, local_epochs: 2, distribution: "iid", dataset: "diabetes_3" } },
];

const RANGES = {
  n_clients: [2, 10, true], rounds: [1, 30, true], local_epochs: [1, 5, true],
  batch_size: [4, 128, true], learning_rate: [0.001, 1, false], seed: [0, 2147483647, true],
};

const ALPHAS = [
  { value: 0.1, label: "Extreme", text: "A clinic may see almost only one risk group." },
  { value: 0.5, label: "Medium", text: "Clearly different, but every group appears." },
  { value: 2, label: "Mild", text: "Only slightly different from each other." },
];

export default function NewSimulation() {
  const navigate = useNavigate();
  const { data: datasets } = useAsync(getDatasets, []);
  const [form, setForm] = useState(DEFAULTS);
  const [showHelp, setShowHelp] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const set = (key, value) => setForm((f) => ({ ...f, [key]: value }));
  const numInput = (key) => ({
    id: key, type: "number", className: "input",
    value: Number.isNaN(form[key]) ? "" : form[key],
    onChange: (e) => set(key, e.target.value === "" ? NaN : Number(e.target.value)),
  });

  // simple checks so mistakes are shown next to the box, before anything is sent
  const problems = {};
  Object.entries(RANGES).forEach(([k, [lo, hi, int]]) => {
    const v = form[k];
    if (!Number.isFinite(v) || v < lo || v > hi || (int && !Number.isInteger(v))) {
      problems[k] = `Enter ${int ? "a whole number" : "a number"} from ${lo} to ${hi}.`;
    }
  });
  if (!form.name.trim()) problems.name = "Give this experiment a name.";
  const hasProblems = Object.keys(problems).length > 0;

  const ds = datasets?.find((d) => d.key === form.dataset);
  const trainPatients = ds ? ds.n_samples - Math.ceil(ds.n_samples * 0.2) : 353;
  const perClinic = Number.isFinite(form.n_clients) && form.n_clients > 0 ? Math.round(trainPatients / form.n_clients) : "?";

  async function submit(e) {
    e.preventDefault();
    if (hasProblems) return;
    setBusy(true); setError(null);
    try {
      const sim = await createSimulation(form);
      navigate(`/simulations/${sim.id}`);
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  }

  async function runPair() {
    if (hasProblems) return;
    setBusy(true); setError(null);
    try {
      const a = await createSimulation({ ...form, name: `${form.name} - similar clinics`, distribution: "iid" });
      const b = await createSimulation({ ...form, name: `${form.name} - different clinics`, distribution: "non_iid" });
      navigate(`/compare?ids=${a.id},${b.id}`);
    } catch (err) { setError(errMsg(err)); setBusy(false); }
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <PageHeader title="New simulation" subtitle="Choose how the clinics are set up, then press Start. Every box explains what to fill in.">
        <button type="button" className="btn-ghost" onClick={() => setShowHelp((v) => !v)}>
          {showHelp ? <EyeOff size={16} /> : <Eye size={16} />} {showHelp ? "Hide help" : "Show help"}
        </button>
      </PageHeader>

      {/* presets */}
      <section>
        <h2 className="section-title mb-2">Start from a ready-made setup</h2>
        <div className="grid gap-3 sm:grid-cols-3">
          {PRESETS.map((p) => (
            <button type="button" key={p.title} onClick={() => setForm({ ...DEFAULTS, ...p.values })}
              className="card !p-4 text-left transition hover:-translate-y-0.5 hover:border-fed">
              <div className="font-extrabold">{p.title}</div>
              <div className="mt-1 text-sm text-ink-soft">{p.text}</div>
              <div className="mt-2 text-xs font-bold text-fed-dark">Click to fill the form</div>
            </button>
          ))}
        </div>
      </section>

      {/* 1. name + data */}
      <section className="card space-y-5">
        <h2 className="section-title">1. Name and data</h2>
        <div className="grid gap-5 md:grid-cols-2">
          <Field label="Experiment name" htmlFor="name" error={problems.name} showHelp={showHelp}
            what="A label so you can recognise this run later in History and Compare."
            enter="Any short text, for example: 5 clinics, similar patients."
            tip="Put the main settings in the name when you plan to compare runs.">
            <input id="name" className="input" maxLength={60} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </Field>
          <Field label="Patient data" htmlFor="dataset" showHelp={showHelp}
            what="The patient records the clinics will learn from. The model predicts how much the diabetes progressed a year later."
            enter="Pick one from the list."
            tip="Start with 2 levels. The 3-level question is harder, so lower accuracy is normal.">
            <select id="dataset" className="input" value={form.dataset} onChange={(e) => set("dataset", e.target.value)}>
              {(datasets || [{ key: "diabetes_2", name: "Diabetes risk: 2 levels" }]).map((d) => (
                <option key={d.key} value={d.key}>{d.name}</option>
              ))}
            </select>
          </Field>
        </div>
        {ds && (
          <details className="rounded-xl border border-line bg-paper/60 px-4 py-3 text-sm">
            <summary className="cursor-pointer font-bold">What is in a patient record? ({ds.n_samples} patients, {ds.n_features} measurements)</summary>
            <p className="mt-2 text-ink-soft">{ds.description}</p>
            <ul className="mt-3 grid gap-x-6 gap-y-1 sm:grid-cols-2">
              {ds.features.map((f) => (
                <li key={f.name}><span className="font-mono font-bold">{f.name}</span> - {f.meaning}</li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-ink-faint">
              Groups the model predicts: {ds.target_names.join(", ")}. Patients per group: {ds.class_counts.join(", ")}.
              The measurements in this public dataset are already scaled, so the numbers are not in real units.
            </p>
          </details>
        )}
      </section>

      {/* 2. clinics + training */}
      <section className="card space-y-5">
        <h2 className="section-title">2. Clinics and training</h2>
        <div className="grid gap-5 md:grid-cols-3">
          <Field label="Number of clinics" htmlFor="n_clients" error={problems.n_clients} chips={[3, 5, 8]} onPick={(v) => set("n_clients", v)} showHelp={showHelp}
            what="How many separate clinics take part. Each gets its own private share of the patients."
            enter="A whole number from 2 to 10."
            tip="5 is a good start. More clinics means fewer patients in each.">
            <input {...numInput("n_clients")} min={2} max={10} />
          </Field>
          <Field label="Rounds" htmlFor="rounds" error={problems.rounds} chips={[5, 10, 20]} onPick={(v) => set("rounds", v)} showHelp={showHelp}
            what="How many times the clinics and the server swap models. One round = train, share numbers, average."
            enter="A whole number from 1 to 30."
            tip="Accuracy usually climbs in the first rounds, then flattens. 10 is enough to see it.">
            <input {...numInput("rounds")} min={1} max={30} />
          </Field>
          <Field label="Practice passes per round" htmlFor="local_epochs" error={problems.local_epochs} chips={[1, 2, 3]} onPick={(v) => set("local_epochs", v)} showHelp={showHelp}
            what="How many times each clinic goes through all its own patients before sharing (called local epochs)."
            enter="A whole number from 1 to 5."
            tip="2 is a good start. More passes need fewer rounds, but clinics with different patients can pull the model apart.">
            <input {...numInput("local_epochs")} min={1} max={5} />
          </Field>
        </div>
      </section>

      {/* 3. how different are the clinics */}
      <section className="card space-y-5">
        <h2 className="section-title">3. How different are the clinics' patients?</h2>
        <Field label="Choose one" showHelp={showHelp}
          what="Whether every clinic sees a similar mix of patients, or very different mixes."
          enter="Click one of the two cards."
          tip="Real clinics are rarely identical, so 'different' is more realistic but harder to learn from.">
          <div className="grid gap-3 sm:grid-cols-2">
            {[
              { v: "iid", title: "Similar clinics (IID)", text: "Every clinic gets a fair, random mix of low- and high-risk patients." },
              { v: "non_iid", title: "Different clinics (Non-IID)", text: "Some clinics mostly get high-risk patients, others mostly low-risk." },
            ].map((o) => (
              <button type="button" key={o.v} aria-pressed={form.distribution === o.v} onClick={() => set("distribution", o.v)}
                className={`rounded-2xl border-2 p-4 text-left transition ${form.distribution === o.v ? "border-fed bg-fed-light" : "border-line bg-white hover:border-fed/50"}`}>
                <div className="font-extrabold">{o.title}</div>
                <div className="mt-1 text-sm text-ink-soft">{o.text}</div>
              </button>
            ))}
          </div>
        </Field>
        {form.distribution === "non_iid" && (
          <Field label="How different?" showHelp={showHelp}
            what="How uneven the clinics are. Behind the scenes this is a number called alpha: smaller means more uneven."
            enter="Click Extreme, Medium or Mild."
            tip="Extreme is the hardest test of federated learning.">
            <div className="grid gap-2 sm:grid-cols-3">
              {ALPHAS.map((a) => (
                <button type="button" key={a.value} aria-pressed={form.non_iid_alpha === a.value} onClick={() => set("non_iid_alpha", a.value)}
                  className={`rounded-xl border-2 p-3 text-left transition ${form.non_iid_alpha === a.value ? "border-central bg-central-light" : "border-line bg-white hover:border-central/50"}`}>
                  <div className="text-sm font-extrabold">{a.label} <span className="font-mono text-xs font-normal text-ink-faint">alpha {a.value}</span></div>
                  <div className="mt-0.5 text-xs text-ink-soft">{a.text}</div>
                </button>
              ))}
            </div>
          </Field>
        )}
      </section>

      {/* 4. advanced */}
      <details className="card">
        <summary className="cursor-pointer section-title">4. Advanced settings (optional)</summary>
        <p className="mt-2 text-sm text-ink-soft">The defaults work well. Open this only when you want to experiment.</p>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          <Field label="Learning rate" htmlFor="learning_rate" error={problems.learning_rate} chips={[0.01, 0.05, 0.1]} onPick={(v) => set("learning_rate", v)} showHelp={showHelp}
            what="How big a step the model takes each time it corrects itself."
            enter="A small number from 0.001 to 1."
            tip="Too big and accuracy jumps around; too small and it learns slowly. 0.05 works well here.">
            <input {...numInput("learning_rate")} step="0.01" min={0.001} max={1} />
          </Field>
          <Field label="Batch size" htmlFor="batch_size" error={problems.batch_size} chips={[8, 16, 32]} onPick={(v) => set("batch_size", v)} showHelp={showHelp}
            what="How many patients a clinic looks at before it adjusts the model once."
            enter="A whole number from 4 to 128."
            tip="16 fits well because each clinic only has a few dozen patients.">
            <input {...numInput("batch_size")} min={4} max={128} />
          </Field>
          <Field label="Random seed" htmlFor="seed" error={problems.seed} chips={[1, 7, 42]} onPick={(v) => set("seed", v)} showHelp={showHelp}
            what="A number that fixes every random choice (how patients are split, the starting model). Same seed and settings give the same result."
            enter="Any whole number, for example 42."
            tip="Keep it the same when comparing two runs. Change it to check whether a result was just luck.">
            <input {...numInput("seed")} min={0} />
          </Field>
        </div>
        <div className="mt-5">
          <label className="flex items-center gap-2.5 text-sm font-bold">
            <input type="checkbox" className="h-4 w-4 accent-[#0E8F7E]" checked={form.run_centralized} onChange={(e) => set("run_centralized", e.target.checked)} />
            Also train one model on all records pooled together
          </label>
          {showHelp && (
            <div className="mt-2 rounded-xl border border-azure/15 bg-azure-light/70 px-3 py-2.5 text-xs leading-relaxed text-ink-soft">
              <p><b className="text-ink">What it is:</b> a reference result for "what if every clinic handed over its records?". It lets you see what federated learning gives up (or not) by keeping data private.</p>
              <p className="mt-1"><b className="text-ink">What to enter:</b> tick or untick the box. <b className="text-ink">Tip:</b> leave it ticked; it only takes a second or two.</p>
            </div>
          )}
        </div>
      </details>

      {/* what will happen */}
      <Note tone="teal" title="What will happen when you press Start">
        <p>
          The {ds ? ds.n_samples : 442} patients are split into a training part ({trainPatients}) and a test part that no clinic ever sees.
          The training patients are shared out among <b>{Number.isFinite(form.n_clients) ? form.n_clients : "?"} clinics</b> (about <b>{perClinic}</b> each,
          {" "}{form.distribution === "iid" ? "with a similar mix" : "with very different mixes"}). Each clinic practises {Number.isFinite(form.local_epochs) ? form.local_epochs : "?"} time(s) on its own patients,
          sends only the learned numbers to the server, and the server averages them. This repeats for {Number.isFinite(form.rounds) ? form.rounds : "?"} rounds.
        </p>
      </Note>

      {error && <Note tone="rose" title="Could not start">{error}</Note>}
      {hasProblems && <Note tone="rose" title="Please fix the highlighted boxes first">Each box tells you which numbers are allowed.</Note>}

      <div className="flex flex-col gap-3 sm:flex-row">
        <button className="btn-primary sm:min-w-52" disabled={busy || hasProblems}><Play size={16} /> {busy ? "Starting..." : "Start simulation"}</button>
        <button type="button" className="btn-ghost" disabled={busy || hasProblems} onClick={runPair}>
          <GitCompare size={16} /> Run similar and different clinics together
        </button>
      </div>
      {showHelp && <p className="text-xs text-ink-soft">The second button runs your settings twice, once with similar clinics and once with different clinics, then opens the Compare page so you can see how much patient differences matter.</p>}
    </form>
  );
}
