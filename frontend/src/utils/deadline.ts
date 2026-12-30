export type DeadlineUrgency = "overdue" | "soon" | "upcoming" | "none";

export type DeadlineMeta = {
  urgency: DeadlineUrgency;
  shortLabel: string;
  formattedDate: string;
  timestamp: number | null;
};

/** Format an ISO deadline string for <input type="datetime-local" /> (YYYY-MM-DDTHH:mm). */
export function toDateTimeLocalValue(iso: string | null | undefined): string {
  if (!iso) return "";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}T${pad(date.getHours())}:${pad(date.getMinutes())}`;
}

export function getDeadlineMeta(
  iso: string | null | undefined,
  isCompleted = false,
  now = new Date()
): DeadlineMeta {
  if (!iso) {
    return { urgency: "none", shortLabel: "", formattedDate: "", timestamp: null };
  }

  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) {
    return { urgency: "none", shortLabel: "", formattedDate: "", timestamp: null };
  }

  const formattedDate = new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(date);

  const diffMs = date.getTime() - now.getTime();
  const diffHours = diffMs / (1000 * 60 * 60);
  const diffDays = diffHours / 24;

  if (isCompleted) {
    return {
      urgency: "upcoming",
      shortLabel: `Due ${formattedDate}`,
      formattedDate,
      timestamp: date.getTime(),
    };
  }

  if (diffMs < 0) {
    const overdueHours = Math.abs(diffHours);
    const label =
      overdueHours < 24
        ? `Overdue (${Math.max(1, Math.round(overdueHours))}h ago)`
        : `Overdue (${Math.floor(overdueHours / 24)}d ago)`;
    return {
      urgency: "overdue",
      shortLabel: label,
      formattedDate,
      timestamp: date.getTime(),
    };
  }

  if (diffHours <= 48) {
    const label =
      diffHours < 1
        ? `Due in ${Math.max(1, Math.round(diffMs / 60000))}m`
        : diffHours < 24
          ? `Due in ${Math.round(diffHours)}h`
          : "Due tomorrow";
    return {
      urgency: "soon",
      shortLabel: label,
      formattedDate,
      timestamp: date.getTime(),
    };
  }

  const label =
    diffDays <= 7
      ? `Due in ${Math.ceil(diffDays)}d`
      : `Due ${formattedDate}`;

  return {
    urgency: "upcoming",
    shortLabel: label,
    formattedDate,
    timestamp: date.getTime(),
  };
}
