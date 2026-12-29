import Card from "../components/Card";
import { BarChart, DonutChart, FlowDiagram, LineChart } from "../components/Charts";
import { funnel, monthly, spending, tasks, type TemplateId } from "../utils/data";

export default function TemplatePage({ id }: { id: TemplateId }) {
  const content = {
    sales: (
      <>
        <Card title="Revenue trend"><LineChart data={monthly} /></Card>
        <Card title="Sales funnel"><BarChart data={funnel} /></Card>
      </>
    ),
    project: (
      <>
        <Card title="Workflow"><FlowDiagram steps={["Plan", "Design", "Build", "Test", "Ship"]} /></Card>
        <Card title="Task status"><DonutChart data={tasks} /></Card>
      </>
    ),
    finance: (
      <>
        <Card title="Spending (%)"><DonutChart data={spending} /></Card>
        <Card title="Monthly spend"><BarChart data={monthly} /></Card>
      </>
    ),
  };
  return <div className="space-y-4">{content[id]}</div>;
}
