import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { createMeeting, getMeetings, deleteMeeting } from "../api/meetingsApi";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";

export default function Meetings() {
  const [list, setList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [error, setError] = useState("");
  const [creating, setCreating] = useState(false);

  const load = () => {
    setLoading(true);
    getMeetings()
      .then(({ data }) => setList(data.data || []))
      .catch(() => setError("Failed to load meetings"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    if (!title.trim()) return;
    setCreating(true);
    setError("");
    try {
      await createMeeting({ title: title.trim() });
      setTitle("");
      load();
    } catch (err) {
      setError(err.response?.data?.message || "Could not create meeting");
    } finally {
      setCreating(false);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm("Cancel this meeting?")) return;
    try {
      await deleteMeeting(id);
      load();
    } catch {
      setError("Could not delete meeting");
    }
  };

  return (
    <>
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Meetings</h1>
        <p className="text-slate-400">Create and join video meetings</p>
      </header>

      <form onSubmit={handleCreate} className="card mb-6 flex flex-col gap-3 sm:flex-row">
        <input
          className="input-field flex-1"
          placeholder="Meeting title"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
        />
        <button type="submit" className="btn-primary shrink-0" disabled={creating}>
          {creating ? "Creating..." : "Create"}
        </button>
      </form>

      <Alert message={error} />

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : list.length === 0 ? (
        <p className="text-slate-400">No meetings yet.</p>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {list.map((m) => (
            <li key={m._id} className="card flex flex-col gap-3">
              <h3 className="font-semibold text-white">{m.title}</h3>
              <p className="text-sm text-slate-400">Room: {m.roomId}</p>
              <p className="text-sm capitalize text-slate-500">{m.status}</p>
              <div className="mt-auto flex flex-wrap gap-2">
                <Link to={`/meetings/room/${m.roomId}`} className="btn-primary text-sm">
                  Join
                </Link>
                <button type="button" className="btn-secondary text-sm" onClick={() => handleDelete(m._id)}>
                  Cancel
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
