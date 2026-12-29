import { useState, type FormEvent } from "react";
import Card from "../components/Card";

export default function Settings() {
  const [name, setName] = useState("");
  const [saved, setSaved] = useState(false);

  const save = (e: FormEvent) => {
    e.preventDefault();
    setSaved(true);
  };

  return (
    <Card title="Profile">
      <form onSubmit={save} className="max-w-sm space-y-3">
        <label className="block text-sm">
          Display name
          <input
            value={name}
            onChange={(e) => { setName(e.target.value); setSaved(false); }}
            className="mt-1 w-full rounded-md border border-slate-300 px-3 py-2"
          />
        </label>
        <button className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white">Save</button>
        {saved && <p role="status" className="text-sm text-teal-700">Saved for this session.</p>}
      </form>
    </Card>
  );
}
