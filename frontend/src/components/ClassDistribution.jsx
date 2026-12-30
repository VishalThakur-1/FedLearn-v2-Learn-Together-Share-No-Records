// Stacked bars showing how many patients of each risk group every clinic received.
// Similar clinics (IID)  -> bars look alike.   Different clinics (Non-IID) -> bars differ.
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PALETTE } from "../utils/format.js";

export default function ClassDistribution({ partition }) {
  if (!partition) return null;
  const rows = partition.clients.map((c) => {
    const row = { clinic: `Clinic ${c.client_id}` };
    partition.classes.forEach((name, i) => { row[name] = c.class_counts[i]; });
    return row;
  });
  return (
    <ResponsiveContainer width="100%" height={260}>
      <BarChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#E0E5EE" />
        <XAxis dataKey="clinic" tick={{ fontSize: 11 }} interval={0} angle={rows.length > 6 ? -35 : 0} textAnchor={rows.length > 6 ? "end" : "middle"} height={rows.length > 6 ? 54 : 30} />
        <YAxis tick={{ fontSize: 12 }} width={36} />
        <Tooltip />
        <Legend verticalAlign="top" height={32} wrapperStyle={{ fontSize: 12 }} />
        {partition.classes.map((name, i) => (
          <Bar key={name} dataKey={name} stackId="a" fill={PALETTE[i % PALETTE.length]} isAnimationActive={false} />
        ))}
      </BarChart>
    </ResponsiveContainer>
  );
}
