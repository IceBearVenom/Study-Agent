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
    <section className="flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5">
      <div className="min-w-0 flex-1">
        <h2 className="text-xl font-semibold wrap-break-word">{name}</h2>
        <h3 className="text-sm">credit: {credit}</h3>
      </div>

      <button
        type="button"
        className="cursor-pointer shrink-0 rounded-xl bg-red-300 p-2"
        onClick={() => navigate(`/subjects/${id}`)}
      >
        <BookOpen />
      </button>

      <button
        type="button"
        aria-label={confirming ? `Confirm deleting ${name}` : `Delete ${name}`}
        className={`cursor-pointer shrink-0 rounded-xl p-2 ${confirming ? "bg-red-600 text-white" : "bg-slate-100"}`}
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
          className="cursor-pointer flex flex-row items-center justify-center gap-3 px-3 py-2 rounded-2xl bg-red-300 text-xl font-semibold"
        >
          <CirclePlus />
          New
        </button>
      </div>

      {isOpen && (
        <form onSubmit={handleSubmit} className="flex flex-wrap gap-3 rounded-xl border border-slate-200 bg-white p-5">
          <input
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Subject name"
            maxLength={200}
            required
            autoFocus
            className="min-w-0 flex-1 rounded-xl border border-slate-200 px-3 py-2"
          />
          <input
            type="number"
            value={credit}
            onChange={(e) => setCredit(e.target.value)}
            placeholder="Credit"
            min={1}
            max={10}
            required
            className="w-28 rounded-xl border border-slate-200 px-3 py-2"
          />
          <button type="submit" disabled={isSaving} className="cursor-pointer rounded-xl bg-red-300 px-4 py-2 disabled:opacity-50">
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button type="button" onClick={closeForm} className="cursor-pointer px-3 py-2">
            Cancel
          </button>
        </form>
      )}

      {error && <p className="text-sm text-red-600">{error}</p>}

      <div className="grid grid-cols-3 gap-3">
        {subjects.map((item) => (
          <SubjectCard key={item.id} {...item} onDelete={removeSubject} />
        ))}
      </div>
    </div>
  );
};

export default Subjects;