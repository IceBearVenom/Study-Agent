import type { ReactNode } from "react";

export default function Card({ icon, title, children }: { icon?: ReactNode, title: string; children: ReactNode }) {
  return (
    <section className="flex flex-row gap-5 rounded-xl border border-border bg-surface p-5 text-text">
      {icon && (
        <span className="flex items-center justify-center bg-primary/50 aspect-square rounded-lg p-2">
          {icon}
        </span>
      )}
      <div className="min-w-0 flex-1">
        <h2 className="mb-4 font-semibold text-text">{title}</h2>
        {children}
      </div>
    </section>
  );
}
