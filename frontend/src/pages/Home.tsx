import { useEffect, useState } from "react";
import { Link } from "react-router";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import ProgressBar from "../components/ProgressBar";
import type { AssignmentSummary } from "../hooks/useAssignments";
import { useSettings } from "../hooks/useSettings";
import { useSubjects } from "../hooks/useSubjects";

const API_URL = "http://localhost:8000";

type SubjectAssignmentItem = AssignmentSummary & {
  subjectId: number;
  subjectName: string;
};

function getGreeting(hour: number) {
  if (hour >= 5 && hour < 12) return "Good Morning";
  if (hour >= 12 && hour < 17) return "Good Afternoon";
  if (hour >= 17 && hour < 21) return "Good Evening";
  return "Good Night";
}

function getProgressStatus(answered: number, total: number) {
  if (total === 0 || answered === 0) return "Not Started";
  if (answered >= total) return "Completed";
  if (answered / total >= 0.75) return "Almost Done";
  return "In Progress";
}

export default function Home() {
  const { name, semester } = useSettings();
  const { subjects } = useSubjects();
  const [assignments, setAssignments] = useState<SubjectAssignmentItem[]>([]);
  const [isLoadingAssignments, setIsLoadingAssignments] = useState(false);

  useEffect(() => {
    let ignore = false;
    if (subjects.length === 0) {
      setAssignments([]);
      return;
    }

    setIsLoadingAssignments(true);
    Promise.all(
      subjects.map(async (subject) => {
        try {
          const res = await fetch(`${API_URL}/subjects/${subject.id}/assignments`);
          if (!res.ok) return [];
          const list = (await res.json()) as AssignmentSummary[];
          return list.map((item) => ({
            ...item,
            subjectId: subject.id,
            subjectName: subject.name,
          }));
        } catch {
          return [];
        }
      })
    )
      .then((groups) => {
        if (!ignore) setAssignments(groups.flat());
      })
      .finally(() => {
        if (!ignore) setIsLoadingAssignments(false);
      });

    return () => {
      ignore = true;
    };
  }, [subjects]);

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
  }).format(now);

  const subtitle = semester ? `${today} \u2022 Semester ${semester}` : today;
  const totalCredits = subjects.reduce((sum, s) => sum + s.credit, 0);

  const stats: [string, number][] = [
    ["Subjects", subjects.length],
    ["Credits", totalCredits],
    ["Assignments", assignments.length],
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={`${greeting}, ${name || "-----"}`} subtitle={subtitle} />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value]) => (
          <Card key={label} title={label}>
            <p className="text-3xl font-bold">{value}</p>
          </Card>
        ))}
      </div>

      <Card title="Assignment Progress">
        {isLoadingAssignments ? (
          <p className="text-sm text-slate-400">Loading assignments...</p>
        ) : assignments.length === 0 ? (
          <p className="text-sm text-slate-500">
            No assignments uploaded yet.{" "}
            <Link to="/assignments" className="font-medium text-indigo-600 hover:underline">
              Open Assignment Helper
            </Link>
          </p>
        ) : (
          <div className="space-y-3">
            {assignments.map((item) => {
              const progress =
                item.total_questions > 0
                  ? Math.round((item.answered_count / item.total_questions) * 100)
                  : 0;
              const status = getProgressStatus(item.answered_count, item.total_questions);

              return (
                <Link
                  key={`${item.subjectId}-${item.id}`}
                  to="/assignments"
                  className="block rounded-xl border border-slate-200 bg-slate-50/50 p-4 transition hover:border-slate-300 hover:bg-slate-50"
                >
                  <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <p className="font-semibold text-slate-900">{item.name}</p>
                      <p className="text-xs text-slate-500">
                        {item.subjectName} &middot; {item.answered_count}/{item.total_questions} answered
                        {item.answered_count > 0 && ` \u2022 ${item.correct_count} correct`}
                      </p>
                    </div>
                    <span className="rounded-full bg-white px-2.5 py-0.5 text-xs font-medium text-slate-700 ring-1 ring-slate-200">
                      {status}
                    </span>
                  </div>
                  <ProgressBar value={progress} />
                </Link>
              );
            })}
          </div>
        )}
      </Card>

      {subjects.length > 0 && (
        <Card title="Your Subjects">
          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {subjects.map((subject) => (
              <Link
                key={subject.id}
                to={`/subjects/${subject.id}`}
                className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50/50 px-4 py-3 transition hover:border-slate-300 hover:bg-slate-50"
              >
                <span className="truncate font-medium text-slate-900">{subject.name}</span>
                <span className="shrink-0 text-xs text-slate-500">{subject.credit} cr</span>
              </Link>
            ))}
          </div>
        </Card>
      )}
    </div>
  );
}
