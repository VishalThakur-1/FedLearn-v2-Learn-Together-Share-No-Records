// Every saved experiment, with download, delete and "compare selected".
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Download, GitCompare, Trash2 } from "lucide-react";
import Note from "../components/Note.jsx";
import PageHeader from "../components/PageHeader.jsx";
import StatusBadge from "../components/StatusBadge.jsx";
import useAsync from "../hooks/useAsync.js";
import { deleteExperiment, errMsg, exportUrl, getExperiments } from "../services/api.js";
import { dateTime, distShort, isActive, pct } from "../utils/format.js";

export default function History() {
  const navigate = useNavigate();
  const { data, error, loading, reload } = useAsync(getExperiments, [], 3000, (rows) => rows.some((e) => isActive(e.status)));
  const [selected, setSelected] = useState([]);
  const [actionError, setActionError] = useState(null);

  const toggle = (id) => setSelected((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  async function remove(e) {
    if (!window.confirm(`Delete "${e.name}" and all its results?`)) return;
    try {
      await deleteExperiment(e.id);
      setSelected((s) => s.filter((x) => x !== e.id));
      reload();
    } catch (err) { setActionError(errMsg(err)); }
  }

  if (loading) return <p className="text-ink-soft">Loading...</p>;
  if (error && !data) return <Note tone="rose" title="Could not load history">{error}</Note>;

  const Actions = ({ e }) => (
    <div className="flex items-center gap-1">
      <a href={exportUrl(e.id)} className="rounded-lg p-2 text-ink-soft hover:bg-paper hover:text-fed-dark" title="Download CSV"><Download size={17} /></a>
      <button onClick={() => remove(e)} className="rounded-lg p-2 text-ink-soft hover:bg-loss-light hover:text-loss" title="Delete"><Trash2 size={17} /></button>
    </div>
  );

  return (
    <div className="space-y-5">
      <PageHeader title="History" subtitle="Every simulation you have run is saved. Tick two or more to compare them.">
        <button className="btn-primary" disabled={selected.length < 1} onClick={() => navigate(`/compare?ids=${selected.join(",")}`)}>
          <GitCompare size={16} /> Compare selected ({selected.length})
        </button>
      </PageHeader>
      {actionError && <Note tone="rose">{actionError}</Note>}

      {data.length === 0 ? (
        <div className="card text-sm text-ink-soft">
          No runs yet. <Link className="font-bold text-fed-dark" to="/new">Start your first simulation.</Link>
        </div>
      ) : (
        <>
          {/* table on larger screens */}
          <div className="card hidden overflow-x-auto !p-0 md:block">
            <table className="w-full text-sm">
              <thead className="bg-paper text-left text-ink-soft">
                <tr><th className="w-10 p-3"></th><th>Name</th><th>Data</th><th>Clinics</th><th>Rounds</th><th>Patient mix</th><th>Accuracy</th><th>Status</th><th>Started</th><th></th></tr>
              </thead>
              <tbody className="divide-y divide-line">
                {data.map((e) => (
                  <tr key={e.id} className="hover:bg-paper/50">
                    <td className="p-3"><input type="checkbox" className="h-4 w-4 accent-[#0E8F7E]" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} aria-label={`Select ${e.name}`} /></td>
                    <td><Link to={`/simulations/${e.id}`} className="font-bold hover:text-fed-dark">{e.name}</Link></td>
                    <td>{e.dataset_name}</td><td>{e.n_clients}</td><td>{e.current_round}/{e.total_rounds}</td>
                    <td>{distShort(e.distribution)}</td><td className="font-bold">{pct(e.final_accuracy)}</td>
                    <td><StatusBadge status={e.status} /></td><td className="whitespace-nowrap">{dateTime(e.created_at)}</td>
                    <td className="pr-3"><Actions e={e} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {/* cards on phones */}
          <div className="space-y-3 md:hidden">
            {data.map((e) => (
              <div key={e.id} className="card !p-4">
                <div className="flex items-start gap-3">
                  <input type="checkbox" className="mt-1 h-5 w-5 accent-[#0E8F7E]" checked={selected.includes(e.id)} onChange={() => toggle(e.id)} aria-label={`Select ${e.name}`} />
                  <div className="min-w-0 flex-1">
                    <Link to={`/simulations/${e.id}`} className="block truncate font-bold">{e.name}</Link>
                    <div className="text-xs text-ink-soft">{e.n_clients} clinics | {distShort(e.distribution)} | {e.dataset_name}</div>
                    <div className="mt-2 flex items-center gap-3 text-sm"><b>{pct(e.final_accuracy)}</b><StatusBadge status={e.status} /></div>
                    <div className="mt-1 text-xs text-ink-faint">{dateTime(e.created_at)}</div>
                  </div>
                  <Actions e={e} />
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
