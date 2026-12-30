// The picture of federated learning: the server in the middle, the clinics around it.
//  - circle size   = how many patients that clinic holds
//  - circle colour = the clinic's latest training loss (darker teal = lower loss = better)
//  - moving dashes = a round is in progress (model going out, learned numbers coming back)
export default function ClientNetwork({ partition, latestClients, running }) {
  if (!partition) return null;
  const clinics = partition.clients;
  const maxSamples = Math.max(...clinics.map((c) => c.samples));
  const losses = latestClients.map((c) => c.local_loss).filter((v) => v != null);
  const maxLoss = Math.max(0.0001, ...losses);
  const cx = 260, cy = 165, rx = 190, ry = 112;

  const lossOf = (id) => latestClients.find((c) => c.client_id === id)?.local_loss;
  const fill = (id) => {
    const l = lossOf(id);
    if (l == null) return "#C9D1E3";
    const t = 1 - Math.min(l / maxLoss, 1);
    return `rgba(14,143,126,${(0.35 + 0.65 * t).toFixed(2)})`;
  };
  const pos = (i) => {
    const ang = (2 * Math.PI * i) / clinics.length - Math.PI / 2;
    return [cx + rx * Math.cos(ang), cy + ry * Math.sin(ang)];
  };

  return (
    <svg viewBox="0 0 520 330" className="h-auto w-full" role="img" aria-label="Server in the centre connected to each clinic">
      {clinics.map((c, i) => {
        const [x, y] = pos(i);
        return <line key={`l${c.client_id}`} x1={cx} y1={cy} x2={x} y2={y} stroke="#8791AE" strokeWidth="1.5" className={running ? "flow" : ""} />;
      })}
      {clinics.map((c, i) => {
        const [x, y] = pos(i);
        const r = 15 + 12 * (c.samples / maxSamples);
        const l = lossOf(c.client_id);
        return (
          <g key={c.client_id}>
            <circle cx={x} cy={y} r={r} fill={fill(c.client_id)} stroke="#0A6E61" strokeWidth="1.5" />
            <text x={x} y={y + 4} textAnchor="middle" fontSize="12" fontWeight="700" fill="#1B2447">C{c.client_id}</text>
            <text x={x} y={y + r + 13} textAnchor="middle" fontSize="10.5" fill="#4A5577">
              {c.samples} patients{l != null ? ` | loss ${l.toFixed(2)}` : ""}
            </text>
          </g>
        );
      })}
      <rect x={cx - 48} y={cy - 26} width="96" height="52" rx="12" fill="#1B2447" />
      <text x={cx} y={cy - 4} textAnchor="middle" fontSize="13" fontWeight="700" fill="#fff">Server</text>
      <text x={cx} y={cy + 13} textAnchor="middle" fontSize="11" fill="#C9D1E3">averages models</text>
    </svg>
  );
}
