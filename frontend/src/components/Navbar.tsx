import { useState } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  House, LayoutTemplate, ChartColumn, Settings,
  ChevronDown, PanelLeftClose, PanelLeftOpen, LibraryBig,
  GraduationCap, ClipboardCheck,
} from "lucide-react";
import { templates } from "../utils/data";
import { useSubjects } from "../hooks/useSubjects";

export default function Navbar() {
  const [collapsed, setCollapsed] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const { pathname } = useLocation();
  const inTemplates = pathname.startsWith("/templates/");
  const inSubjects = pathname.startsWith("/subjects");
  const [subjectsOpen, setSubjectsOpen] = useState(inSubjects);
  const { subjects } = useSubjects();

  const link = (active: boolean) =>
    `flex w-full items-center gap-3 rounded-md px-3 py-2 text-sm font-medium focus-visible:outline-2 focus-visible:outline-indigo-500 ${
      collapsed ? "justify-center" : ""
    } ${active ? "bg-indigo-600 text-white" : "text-slate-600 hover:bg-slate-100"}`;

  const subLink = ({ isActive }: { isActive: boolean }) =>
    `block rounded-md px-3 py-2 hover:bg-slate-100 ${
      isActive ? "bg-indigo-50 text-indigo-700" : ""
    }`;

  const toggleTemplates = () => {
    if (collapsed) {
      setCollapsed(false);
      setMenuOpen(true);
    } else {
      setMenuOpen((o) => !o);
    }
  };

  const item = (to: string, label: string, Icon: typeof House) => (
    <NavLink
      to={to}
      end
      className={({ isActive }) => link(isActive)}
      aria-label={label}
      title={collapsed ? label : undefined}
    >
      <Icon size={20} className="shrink-0" />
      {!collapsed && <span>{label}</span>}
    </NavLink>
  );

  return (
    <header
      className={`sticky top-0 flex h-screen shrink-0 flex-col border-r border-slate-200 bg-white transition-[width] duration-200 motion-reduce:transition-none ${
        collapsed ? "w-16" : "w-60"
      }`}
    >
      <div className={`flex items-center p-3 ${collapsed ? "justify-center" : "justify-between"}`}>
        {!collapsed && (
          <Link to="/" className="flex items-center gap-2 px-1 font-bold">
            <GraduationCap size={20} /> Study Agent
          </Link>
        )}
        <button
          onClick={() => setCollapsed((c) => !c)}
          aria-label={collapsed ? "Expand sidebar" : "Minimize sidebar"}
          aria-expanded={!collapsed}
          className="rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500"
        >
          {collapsed ? <PanelLeftOpen size={20} /> : <PanelLeftClose size={20} />}
        </button>
      </div>

      <nav className="flex flex-1 flex-col gap-1 overflow-y-auto px-2 pb-3">
        {item("/", "Home", House)}

        <button
          onClick={toggleTemplates}
          aria-expanded={!collapsed && menuOpen}
          aria-label="Templates"
          title={collapsed ? "Templates" : undefined}
          className={link(inTemplates)}
        >
          <LayoutTemplate size={20} className="shrink-0" />
          {!collapsed && (
            <>
              <span className="flex-1 text-left">Templates</span>
              <ChevronDown size={16} className={menuOpen ? "rotate-180" : ""} />
            </>
          )}
        </button>

        {!collapsed && menuOpen && (
          <ul className="ml-5 space-y-1 border-l border-slate-200 pl-2">
            {templates.map((t) => (
              <li key={t.id}>
                <NavLink to={`/templates/${t.id}`} className={subLink}>
                  <span className="block text-sm font-medium">{t.name}</span>
                  <span className="block text-xs text-slate-500">{t.about}</span>
                </NavLink>
              </li>
            ))}
          </ul>
        )}

        {/* Label opens the Subjects page, chevron toggles the list */}
        <div className="flex items-center gap-1">
          {item("/subjects", "Subjects", LibraryBig)}
          {!collapsed && (
            <button
              type="button"
              onClick={() => setSubjectsOpen((o) => !o)}
              aria-expanded={subjectsOpen}
              aria-label="Toggle subject list"
              className="shrink-0 rounded-md p-2 text-slate-600 hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-indigo-500"
            >
              <ChevronDown size={16} className={subjectsOpen ? "rotate-180" : ""} />
            </button>
          )}
        </div>

        {!collapsed && subjectsOpen && (
          <ul className="ml-5 space-y-1 border-l border-slate-200 pl-2">
            {subjects.length === 0 && (
              <li className="px-3 py-2 text-xs text-slate-500">No subjects yet</li>
            )}
            {subjects.map((s) => (
              <li key={s.id}>
                <NavLink to={`/subjects/${s.id}`} className={subLink}>
                  <span className="block truncate text-sm font-medium">{s.name}</span>
                  <span className="block text-xs text-slate-500">{s.credit} credit</span>
                </NavLink>
              </li>
            ))}
          </ul>
        )}

        {item("/assignments", "Assignment Helper", ClipboardCheck)}
        {item("/analytics", "Analytics", ChartColumn)}
        {item("/settings", "Settings", Settings)}
      </nav>
    </header>
  );
}