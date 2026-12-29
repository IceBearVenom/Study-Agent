import Card from "../components/Card";
import { LineChart } from "../components/Charts";
import { funnel, monthly } from "../utils/data";

export default function Analytics() {
  return (
    <div className="space-y-4">
      <Card title="Growth"><LineChart data={monthly} /></Card>
      <Card title="Conversion">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b"><th className="py-2">Stage</th><th>Count</th><th>% of visits</th></tr>
          </thead>
          <tbody>
            {funnel.map((f) => (
              <tr key={f.label} className="border-b last:border-0">
                <td className="py-2">{f.label}</td>
                <td>{f.value}</td>
                <td>{Math.round((f.value / funnel[0].value) * 100)}%</td>
              </tr>
            ))}
          </tbody>
        </table>
      </Card>
    </div>
  );
}
