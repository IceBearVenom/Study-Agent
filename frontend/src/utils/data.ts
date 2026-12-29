export type TemplateId = "material" | "assigment" | "track";
export type Page = "home" | "subject" | "analytics" | "settings" | TemplateId;

export interface Point { label: string; value: number }

export const templates: { id: TemplateId; name: string; about: string }[] = [
  { id: "material", name: "Material", about: "Subject material" },
  { id: "assigment", name: "Assigment", about: "Subject assigment" },
  { id: "track", name: "Track", about: "Track your subject" },
];

export const monthly: Point[] = [
  { label: "Jan", value: 32 }, { label: "Feb", value: 45 }, { label: "Mar", value: 38 },
  { label: "Apr", value: 61 }, { label: "May", value: 55 }, { label: "Jun", value: 74 },
];

export const funnel: Point[] = [
  { label: "Visits", value: 1200 }, { label: "Leads", value: 640 },
  { label: "Trials", value: 280 }, { label: "Paid", value: 110 },
];

export const tasks: Point[] = [
  { label: "Done", value: 24 }, { label: "In progress", value: 11 }, { label: "To do", value: 9 },
];

export const spending: Point[] = [
  { label: "Salaries", value: 52 }, { label: "Tools", value: 18 },
  { label: "Marketing", value: 20 }, { label: "Other", value: 10 },
];

export const SUBJECTS = [
  {
    title: "Calculus 2",
    credit: 3
  },
  {
    title: "Data Structure",
    credit: 2
  },
  {
    title: "Network",
    credit: 3
  },
  {
    title: "Experiment",
    credit: 1
  },
]
