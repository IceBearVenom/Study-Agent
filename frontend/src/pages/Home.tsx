import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import {
  AlertTriangle,
  BookOpenText,
  CalendarClock,
  ClipboardCheck,
  LibraryBig,
} from "lucide-react";
import Card from "../components/Card";
import PageHeader from "../components/PageHeader";
import ProgressBar from "../components/ProgressBar";
import type { AssignmentSummary } from "../hooks/useAssignments";
import { useSettings } from "../hooks/useSettings";
import { useSubjects } from "../hooks/useSubjects";
import { getDeadlineMeta } from "../utils/deadline";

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

  // Prioritize incomplete assignments with earliest deadlines at the top
  const prioritizedAssignments = useMemo(() => {
    const deadlineTime = (iso: string | null) => {
      if (!iso) return Number.POSITIVE_INFINITY;
      const t = new Date(iso).getTime();
      return Number.isNaN(t) ? Number.POSITIVE_INFINITY : t;
    };

    return [...assignments].sort((a, b) => {
      const aDone = a.total_questions > 0 && a.answered_count >= a.total_questions;
      const bDone = b.total_questions > 0 && b.answered_count >= b.total_questions;
      if (aDone !== bDone) return aDone ? 1 : -1;

      const aTime = deadlineTime(a.deadline);
      const bTime = deadlineTime(b.deadline);
      if (aTime !== bTime) return aTime - bTime;

      return b.id - a.id;
    });
  }, [assignments]);

  const now = new Date();
  const greeting = getGreeting(now.getHours());
  const today = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
  }).format(now);

  const subtitle = semester ? `${today} \u2022 Semester ${semester}` : today;
  const totalCredits = subjects.reduce((sum, s) => sum + s.credit, 0);

  const stats: [string, number, React.ReactNode][] = [
    ["Subjects", subjects.length, <LibraryBig size={42} className="text-primary" />],
    ["Credits", totalCredits, <BookOpenText size={42} className="text-primary" />],
    ["Assignments", assignments.length, <ClipboardCheck size={42} className="text-primary" />],
  ];

  return (
    <div className="space-y-4">
      <PageHeader title={`${greeting}, ${name || "-----"}`} subtitle={subtitle} />

      <div className="grid gap-4 sm:grid-cols-3">
        {stats.map(([label, value, icon]) => (
          <Card key={label} icon={icon} title={label}>
            <p className="text-3xl font-bold text-text">{value}</p>
          </Card>
        ))}
      </div>

      {/* Side-by-side: Assignment Progress (2/3) & Your Subjects (1/3) */}
      <div className="grid items-start gap-4 lg:grid-cols-3">
        <div className="min-w-0 lg:col-span-2">
          <Card title="Assignment Progress">
            {isLoadingAssignments ? (
              <p className="text-sm text-muted">Loading assignments...</p>
            ) : prioritizedAssignments.length === 0 ? (
              <p className="text-sm text-muted">
                No assignments uploaded yet.{" "}
                <Link to="/assignments" className="font-medium text-primary hover:underline">
                  Open Assignment Helper
                </Link>
              </p>
            ) : (
              <div className="space-y-3">
                {prioritizedAssignments.map((item) => {
                  const isCompleted =
                    item.total_questions > 0 &&
                    item.answered_count >= item.total_questions;
                  const progress =
                    item.total_questions > 0
                      ? Math.round((item.answered_count / item.total_questions) * 100)
                      : 0;
                  const status = getProgressStatus(
                    item.answered_count,
                    item.total_questions
                  );
                  const deadline = getDeadlineMeta(item.deadline, isCompleted, now);

                  let cardStyle =
                    "border border-border bg-bg hover:border-primary/60 hover:bg-primary-soft/40";
                  if (!isCompleted && deadline.urgency === "overdue") {
                    cardStyle =
                      "border border-rose-500/40 border-l-4 border-l-rose-500 bg-rose-500/10 hover:bg-rose-500/15";
                  } else if (!isCompleted && deadline.urgency === "soon") {
                    cardStyle =
                      "border border-amber-500/40 border-l-4 border-l-amber-500 bg-amber-500/10 hover:bg-amber-500/15";
                  } else if (!isCompleted && deadline.urgency === "upcoming") {
                    cardStyle =
                      "border border-primary/35 border-l-4 border-l-primary bg-primary-soft/35 hover:bg-primary-soft/55";
                  }

                  return (
                    <Link
                      key={`${item.subjectId}-${item.id}`}
                      to="/assignments"
                      className={`block rounded-xl p-4 transition ${cardStyle}`}
                    >
                      <div className="mb-2 flex flex-wrap items-start justify-between gap-2">
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <p className="truncate font-semibold text-text">
                              {item.name}
                            </p>
                            {deadline.urgency !== "none" && (
                              <span
                                className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-semibold ${
                                  !isCompleted && deadline.urgency === "overdue"
                                    ? "bg-rose-500/20 text-rose-800 dark:text-rose-300"
                                    : !isCompleted && deadline.urgency === "soon"
                                      ? "bg-amber-500/20 text-amber-800 dark:text-amber-300"
                                      : "bg-primary-soft text-primary"
                                }`}
                                title={`Deadline: ${deadline.formattedDate}`}
                              >
                                {!isCompleted && deadline.urgency === "overdue" ? (
                                  <AlertTriangle className="h-3 w-3" />
                                ) : (
                                  <CalendarClock className="h-3 w-3" />
                                )}
                                {deadline.shortLabel}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 text-xs text-muted">
                            {item.subjectName} &middot; {item.answered_count}/
                            {item.total_questions} answered
                            {item.answered_count > 0 &&
                              ` \u2022 ${item.correct_count} correct`}
                          </p>
                        </div>

                        <span
                          className={`shrink-0 rounded-full px-2.5 py-0.5 text-xs font-medium ${
                            isCompleted
                              ? "bg-emerald-500/15 text-emerald-800 dark:text-emerald-300"
                              : "bg-primary-soft text-primary"
                          }`}
                        >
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
        </div>

        <div className="min-w-0 lg:col-span-1">
          <Card title="Your Subjects">
            {subjects.length === 0 ? (
              <p className="text-sm text-muted">
                No subjects yet.{" "}
                <Link to="/subjects" className="font-medium text-primary hover:underline">
                  Add one
                </Link>
              </p>
            ) : (
              <div className="space-y-2">
                {subjects.map((subject) => (
                  <Link
                    key={subject.id}
                    to={`/subjects/${subject.id}`}
                    className="flex items-center justify-between gap-2 rounded-lg border border-border bg-bg px-3.5 py-2.5 text-sm transition hover:border-primary/60 hover:bg-primary-soft/40"
                  >
                    <span className="truncate font-medium text-text">
                      {subject.name}
                    </span>
                    <span className="shrink-0 rounded-md bg-primary-soft px-2 py-0.5 text-xs font-medium text-primary">
                      {subject.credit} cr
                    </span>
                  </Link>
                ))}
              </div>
            )}
          </Card>
        </div>
      </div>
    </div>
  );
}
