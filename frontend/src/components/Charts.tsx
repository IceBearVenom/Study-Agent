import type { Point } from "../utils/data";

const colors = ["#4f46e5", "#0d9488", "#f59e0b", "#94a3b8"];

export function BarChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.map((d) => d.value));
  return (
    <div className="flex h-48 items-end gap-3">
      {data.map((d) => (
        <div key={d.label} className="flex h-full flex-1 flex-col items-center justify-end gap-1 text-xs">
          <span>{d.value}</span>
          <div className="w-full rounded-t bg-indigo-600" style={{ height: `${(d.value / max) * 80}%` }} />
          <span className="text-slate-500">{d.label}</span>
        </div>
      ))}
    </div>
  );
}

export function LineChart({ data }: { data: Point[] }) {
  const max = Math.max(...data.map((d) => d.value));
  const points = data
    .map((d, i) => `${(i / (data.length - 1)) * 300},${110 - (d.value / max) * 100}`)
    .join(" ");
  return (
    <div>
      <svg viewBox="-5 0 310 120" className="w-full" role="img" aria-label="Line chart of monthly values">
        <polyline points={points} fill="none" stroke={colors[0]} strokeWidth="3" strokeLinejoin="round" />
      </svg>
      <div className="flex justify-between text-xs text-slate-500">
        {data.map((d) => <span key={d.label}>{d.label}</span>)}
      </div>
    </div>
  );
}

export function DonutChart({ data }: { data: Point[] }) {
  const total = data.reduce((sum, d) => sum + d.value, 0);
  let start = 0;
  const stops = data.map((d, i) => {
    const from = start;
    start += (d.value / total) * 100;
    return `${colors[i % colors.length]} ${from}% ${start}%`;
  });
  return (
    <div className="flex flex-wrap items-center gap-6">
      <div className="grid size-40 place-items-center rounded-full" style={{ background: `conic-gradient(${stops.join(",")})` }}>
        <div className="grid size-24 place-items-center rounded-full bg-white text-xl font-bold">{total}</div>
      </div>
      <ul className="space-y-1 text-sm">
        {data.map((d, i) => (
          <li key={d.label} className="flex items-center gap-2">
            <span className="size-3 rounded-sm" style={{ background: colors[i % colors.length] }} />
            {d.label}: {d.value}
          </li>
        ))}
      </ul>
    </div>
  );
}

export function FlowDiagram({ steps }: { steps: string[] }) {
  return (
    <ol className="flex flex-col items-center gap-2 sm:flex-row">
      {steps.map((step, i) => (
        <li key={step} className="contents">
          {i > 0 && <span aria-hidden className="rotate-90 text-slate-400 sm:rotate-0">→</span>}
          <span className="w-full rounded-lg border-2 border-indigo-600 px-3 py-3 text-center text-sm font-medium sm:flex-1">
            {step}
          </span>
        </li>
      ))}
    </ol>
  );
}
