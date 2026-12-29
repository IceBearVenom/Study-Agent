import { Navigate, Route, Routes, useParams } from "react-router";
import Navbar from "./components/Navbar";
import { templates } from "./utils/data";
import Analytics from "./pages/Analytics";
import Assignments from "./pages/Assignments";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import TemplatePage from "./pages/Template";
import Subjects from "./pages/Subjects/Subjects";
import SubjectDetail from "./pages/Subjects/SubjectDetail";


function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
    </>
  );
}

function TemplateRoute() {
  const { id } = useParams();
  const template = templates.find((t) => t.id === id);
  if (!template) return <Navigate to="/" replace />;

  return (
    <Page>
      <TemplatePage key={template.id} id={template.id} />
    </Page>
  );
}

function SubjectRoute() {
  const { id } = useParams();
  if (!id) return <Navigate to="/subjects" replace />;

  return (
    <Page>
      <SubjectDetail key={id} id={Number(id)} />
    </Page>
  );
}

export default function App() {
  return (
    <div className="flex min-h-screen">
      <Navbar />
      <main className="mx-auto min-w-0 max-w-7xl flex-1 px-4 py-6">
        <Routes>
          <Route path="/" element={<Page><Home /></Page>} />
          <Route path="/subjects" element={<Page><Subjects /></Page>} />
          <Route path="/subjects/:id" element={<SubjectRoute />} />
          <Route path="/assignments" element={<Page><Assignments /></Page>} />
          <Route path="/analytics" element={<Page><Analytics /></Page>} />
          <Route path="/settings" element={<Page><Settings /></Page>} />
          <Route path="/templates/:id" element={<TemplateRoute />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}