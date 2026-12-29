import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import ProgressBar from "../components/ProgressBar";

const stats = [["Courses", "9"], ["Credits", "24"], ["Assigments", "5"]];
const assigments = [
  {
    assigmentName: "Calculus 2", 
    progress: 54,  
    progressStatus: "On Progress"
  },
  {
    assigmentName: "Calculus 2", 
    progress: 80,  
    progressStatus: "Almost Done"
  }

]

export default function Home() {

  const today = new Intl.DateTimeFormat(undefined, {
    weekday: 'long',
  }).format(new Date());

  return (
    <div className="space-y-4">
      <PageHeader title="Good Morning, -----" subtitle={`${today} \u2022 Semester 2`} />
      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <Card key={label} title={label}>
            <p className="text-3xl font-bold">{value}</p>
          </Card>
        ))}
      </div> 
      <div>
        <Card key="assigment-progress" title="Assigment Progress">
          {assigments.map((item, id) => (
              <Card key={id} title={item.assigmentName}>
                <p>{item.progressStatus}</p>
                <ProgressBar value={item.progress}/>
              </Card>
          ))}
        </Card>

      </div>
    </div>
  );
}
