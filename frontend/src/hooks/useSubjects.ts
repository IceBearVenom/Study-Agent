import { useEffect, useState, type FormEvent } from "react";

const API_URL = "http://localhost:8000/subjects/";

export type Subject = { id: number; name: string; credit: number };

export const useSubjects = () => {
  const [subjects, setSubjects] = useState<Subject[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [name, setName] = useState("");
  const [credit, setCredit] = useState("");
  const [isSaving, setIsSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let ignore = false;
    fetch(API_URL)
      .then((res) => {
        if (!res.ok) throw new Error("Could not load subjects");
        return res.json();
      })
      .then((data: Subject[]) => !ignore && setSubjects(data))
      .catch((err: Error) => !ignore && setError(err.message));
    return () => {
      ignore = true;
    };
  }, []);

  const openForm = () => setIsOpen(true);

  const closeForm = () => {
    setIsOpen(false);
    setName("");
    setCredit("");
    setError(null);
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!name.trim() || isSaving) return;

    setIsSaving(true);
    setError(null);
    try {
      const res = await fetch(API_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), credit: Number(credit) }),
      });
      if (!res.ok) throw new Error("Could not add subject");
      const created: Subject = await res.json();
      setSubjects((prev) => [...prev, created]);
      closeForm();
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setIsSaving(false);
    }
  };

  const removeSubject = async (id: number) => {
    setError(null);
    try {
      const res = await fetch(`${API_URL}${id}`, { method: "DELETE" });
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        throw new Error(data?.detail ?? "Could not delete subject");
      }
      setSubjects((prev) => prev.filter((s) => s.id !== id));
    } catch (err) {
      setError((err as Error).message);
    }
  };

  return {
    removeSubject,
    subjects, isOpen, name, setName, credit, setCredit,
    isSaving, error, openForm, closeForm, handleSubmit,
  };
};