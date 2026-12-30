import { useEffect, useRef, useState, type CSSProperties } from "react";
import { Link, NavLink, useLocation } from "react-router";
import {
  House,
  Settings,
  ChevronDown,
  LibraryBig,
  ClipboardCheck,
} from "lucide-react";
import icon from "../assets/icon.svg";

import { useSubjects } from "../hooks/useSubjects";
import { cn } from "../utils/cn";

function ScrollingSubjectName({ text }: { text: string }) {
  const containerRef = useRef<HTMLSpanElement>(null);
  const textRef = useRef<HTMLSpanElement>(null);
  const [overflow, setOverflow] = useState(0);

  useEffect(() => {
    const measure = () => {
      const container = containerRef.current;
      const inner = textRef.current;
      if (!container || !inner) return;
      const diff = Math.ceil(inner.scrollWidth - container.clientWidth);
      setOverflow(diff > 2 ? diff : 0);
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [text]);

  const marqueeStyle: CSSProperties | undefined =
    overflow > 0
      ? ({
          "--marquee-offset": `-${overflow}px`,
          "--marquee-duration": `${Math.max(4.5, overflow / 16 + 2.5).toFixed(1)}s`,
        } as CSSProperties)
      : undefined;

  return (
    <span
      ref={containerRef}
      className="block w-full overflow-hidden whitespace-nowrap"
    >
      <span
        ref={textRef}
        style={marqueeStyle}
        className={cn(
          "inline-block text-[11px] font-medium leading-tight",
          overflow > 0
            ? "animate-subject-marquee pr-1 group-hover:[animation-play-state:paused]"
            : "w-full text-center"
        )}
      >
        {text}
      </span>
    </span>
  );
}

export default function Navbar() {
  const { pathname } = useLocation();
  const inSubjects = pathname.startsWith("/subjects");
  const [subjectsOpen, setSubjectsOpen] = useState(inSubjects);
  const { subjects } = useSubjects();

  const link = (active: boolean) =>
    cn(
      "flex w-full flex-col items-center justify-center gap-1 rounded-lg px-1.5 py-2.5 text-center transition-colors focus-visible:outline-2 focus-visible:outline-primary",
      active
        ? "bg-primary text-primary-foreground"
        : "text-muted hover:bg-primary-soft hover:text-text"
    );

  const subLink = ({ isActive }: { isActive: boolean }) =>
    cn(
      "group block w-full rounded-md px-1.5 py-1.5 transition-colors focus-visible:outline-2 focus-visible:outline-primary",
      isActive
        ? "bg-primary-soft text-primary"
        : "text-muted hover:bg-primary-soft/60 hover:text-text"
    );

  const item = (to: string, label: string, Icon: typeof House) => (
    <NavLink
      to={to}
      end
      className={({ isActive }) => link(isActive)}
      aria-label={label}
      title={label}
    >
      <Icon size={20} className="shrink-0" />
      <span className="w-full break-words text-[11px] font-medium leading-tight line-clamp-2">
        {label}
      </span>
    </NavLink>
  );

  return (
    <header className="sticky top-0 flex h-screen w-24 shrink-0 flex-col border-r border-border bg-surface">
      <div className="flex items-center justify-center border-b border-border px-2 py-3">
        <Link
          to="/"
          className="flex flex-col items-center text-center font-bold text-text"
          title="Study Agent"
        >
          <img className="dark:brightness-0 dark:invert" sizes="22" src={icon} alt="study-agent-icon" />
          <span className="text-[10px] leading-tight tracking-tight">
            Study Agent
          </span>
        </Link>
      </div>

      <nav className="flex flex-1 flex-col gap-1.5 overflow-y-auto px-2 py-3">
        {item("/", "Home", House)}

        {/* Subjects link + compact toggle for scrolling subject dropdown */}
        <div className="flex flex-col items-center gap-1">
          {item("/subjects", "Subjects", LibraryBig)}
          <button
            type="button"
            onClick={() => setSubjectsOpen((o) => !o)}
            aria-expanded={subjectsOpen}
            aria-label="Toggle subject list"
            title={subjectsOpen ? "Hide subjects" : "Show subjects"}
            className="flex w-full cursor-pointer items-center justify-center rounded-md py-0.5 text-muted transition-colors hover:bg-primary-soft hover:text-text focus-visible:outline-2 focus-visible:outline-primary"
          >
            <ChevronDown
              size={14}
              className={cn(
                "transition-transform duration-150",
                subjectsOpen && "rotate-180"
              )}
            />
          </button>
        </div>

        {subjectsOpen && (
          <ul className="max-h-48 space-y-1 overflow-y-auto rounded-lg border border-border bg-bg/70 p-1">
            {subjects.length === 0 && (
              <li className="px-1 py-2 text-center text-[10px] text-muted">
                No subjects
              </li>
            )}
            {subjects.map((s) => (
              <li key={s.id}>
                <NavLink
                  to={`/subjects/${s.id}`}
                  className={subLink}
                  title={`${s.name} (${s.credit} credit)`}
                >
                  <ScrollingSubjectName text={s.name} />
                </NavLink>
              </li>
            ))}
          </ul>
        )}

        {item("/assignments", "Assignment Helper", ClipboardCheck)}
        {item("/settings", "Settings", Settings)}
      </nav>
    </header>
  );
}
