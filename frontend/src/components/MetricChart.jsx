// A reusable line chart (Recharts). `series` says which data keys to draw and in which colour.
import { CartesianGrid, Legend, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";

export default function MetricChart({ data, series, xKey = "round", yFormat, domain, height = 240, xLabel = "Round" }) {
  if (!data || data.length === 0) {
    return <div className="py-12 text-center text-sm text-ink-faint">Waiting for the first round to finish...</div>;
  }
  return (
    <ResponsiveContainer width="100%" height={height}>
      <LineChart data={data} margin={{ top: 8, right: 12, left: 0, bottom: 16 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E5EE" />
        <XAxis dataKey={xKey} tick={{ fontSize: 12 }} label={{ value: xLabel, position: "insideBottom", offset: -8, fontSize: 12 }} />
        <YAxis tick={{ fontSize: 12 }} domain={domain} tickFormatter={yFormat} width={48} />
        <Tooltip formatter={(v) => (yFormat ? yFormat(v) : v)} labelFormatter={(l) => `${xLabel} ${l}`} />
        {series.length > 1 && <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />}
        {series.map((s) => (
          <Line key={s.key} type="monotone" dataKey={s.key} name={s.name} stroke={s.color} strokeWidth={2.5}
            dot={{ r: 2.5 }} connectNulls isAnimationActive={false} />
        ))}
      </LineChart>
    </ResponsiveContainer>
  );
}
