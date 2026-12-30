import { useState } from "react";
import { CirclePlus, BookOpen, Trash2 } from "lucide-react";
import { useNavigate } from "react-router";
import PageHeader from "../../components/PageHeader";
import { useSubjects, type Subject } from "../../hooks/useSubjects";

type CardProps = Subject & { onDelete: (id: number) => void };

const SubjectCard = ({ id, name, credit, onDelete }: CardProps) => {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);

  return (
    <section className="flex items-center justify-between gap-4 rounded-xl border border-border bg-surface p-5 text-text transition hover:border-primary/50">
      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-semibold text-text wrap-break-word">{name}</h2>
        <h3 className="text-sm text-muted">credit: {credit}</h3>
      </div>

      <button
        type="button"
        aria-label={`Open ${name}`}
        className="cursor-pointer shrink-0 rounded-xl bg-primary p-2 text-primary-foreground transition hover:opacity-90"
        onClick={() => navigate(`/subjects/${id}`)}
      >
        <BookOpen />
      </button>

      <button
        type="button"
        aria-label={confirming ? `Confirm deleting ${name}` : `Delete ${name}`}
        className={`cursor-pointer shrink-0 rounded-xl p-2 text-sm font-medium transition ${
          confirming
            ? "bg-red-600 text-white"
            : "border border-border bg-bg text-muted hover:border-red-500/40 hover:bg-red-500/10 hover:text-red-600 dark:hover:text-red-400"
        }`}
        onClick={() => (confirming ? onDelete(id) : setConfirming(true))}
        onBlur={() => setConfirming(false)}
        onMouseLeave={() => setConfirming(false)}
      >
        {confirming ? "Delete?" : <Trash2 />}
      </button>
    </section>
  );
};

const Subjects = () => {
  const {
    subjects, isOpen, name, setName, credit, setCredit,
    isSaving, error, openForm, closeForm, handleSubmit, removeSubject,
  } = useSubjects();

  return (
    <div className="flex flex-col gap-3">
      <PageHeader title="Subjects" />

      <div className="flex w-full justify-end">
        <button
          type="button"
          onClick={openForm}
          className="cursor-pointer flex flex-row items-center justify-center gap-2.5 rounded-2xl bg-primary px-4 py-2 text-lg font-semibold text-primary-foreground transition hover:opacity-90"
        >
          <CirclePlus />
          New
        </button>
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 rounded-xl border border-border bg-surface p-5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Subject name"
            maxLength={200}
            required
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-border bg-bg px-3 py-2 text-text placeholder:text-muted/70 focus:border-primary focus:outline-none"
          />
          <input
            type="number"
            value={credit}
            onChange={(e) => setCredit(e.target.value)}
            placeholder="Credit"
            min={1}
            max={10}
            required
            className="w-28 rounded-xl border border-border bg-bg px-3 py-2 text-text placeholder:text-muted/70 focus:border-primary focus:outline-none"
          />
          <button
            type="submit"
            disabled={isSaving}
            className="cursor-pointer rounded-xl bg-primary px-4 py-2 font-medium text-primary-foreground transition hover:opacity-90 disabled:opacity-50"
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            type="button"
            onClick={closeForm}
            className="cursor-pointer rounded-xl border border-border bg-bg px-3 py-2 text-muted transition hover:text-text"
          >
            Cancel
          </button>
        </form>
      )}

      {error && (
        <p className="rounded-lg border border-red-500/25 bg-red-500/10 px-3 py-2 text-sm text-red-700 dark:text-red-300">
          {error}
        </p>
      )}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {subjects.map((item) => (
          <SubjectCard key={item.id} {...item} onDelete={removeSubject} />
        ))}
      </div>
    </div>
  );
};

export default Subjects;