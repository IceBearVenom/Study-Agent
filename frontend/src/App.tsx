import { Navigate, Route, Routes, useParams } from "react-router";
import Navbar from "./components/Navbar";
import Assignments from "./pages/Assignments";
import Home from "./pages/Home";
import Settings from "./pages/Settings";
import Subjects from "./pages/Subjects/Subjects";
import SubjectDetail from "./pages/Subjects/SubjectDetail";


function Page({ children }: { children: React.ReactNode }) {
  return (
    <>
      {children}
    </>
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
          <Route path="/settings" element={<Page><Settings /></Page>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </div>
  );
}