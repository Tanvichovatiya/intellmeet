import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getUserAnalytics } from "../api/analyticsApi";
import { getDashboard } from "../api/meetingsApi";
import Spinner from "../components/ui/Spinner";

export default function Dashboard() {
  const [analytics, setAnalytics] = useState(null);
  const [meetings, setMeetings] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([getUserAnalytics(), getDashboard({ limit: 5 })])
      .then(([a, m]) => {
        setAnalytics(a.data.analytics);
        setMeetings(m.data.data || []);
      })
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center py-20">
        <Spinner />
      </div>
    );
  }

  const stats = [
    { label: "Hosted", value: analytics?.meetingsHosted ?? 0 },
    { label: "Joined", value: analytics?.meetingsParticipated ?? 0 },
    { label: "Tasks done", value: analytics?.tasksCompleted ?? 0 },
    { label: "Completion %", value: `${analytics?.taskCompletionRate ?? 0}%` },
  ];

  return (
    <>
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white sm:text-3xl">Dashboard</h1>
          <p className="text-slate-400">Your meetings and productivity</p>
        </div>
        <Link to="/meetings" className="btn-primary text-center">
          + New meeting
        </Link>
      </div>

      <div className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {stats.map((s) => (
          <div key={s.label} className="card">
            <p className="text-sm text-slate-400">{s.label}</p>
            <p className="mt-1 text-2xl font-bold text-white">{s.value}</p>
          </div>
        ))}
      </div>

      <section className="card">
        <h2 className="mb-4 text-lg font-semibold text-white">Recent meetings</h2>
        {meetings.length === 0 ? (
          <p className="text-slate-400">No meetings yet. Create one to get started.</p>
        ) : (
          <ul className="divide-y divide-slate-800">
            {meetings.map((m) => (
              <li
                key={m._id}
                className="flex flex-col gap-2 py-3 sm:flex-row sm:items-center sm:justify-between"
              >
                <div>
                  <p className="font-medium text-white">{m.title}</p>
                  <p className="text-sm text-slate-400">Status: {m.status}</p>
                </div>
                {m.roomId && (
                  <Link to={`/meetings/room/${m.roomId}`} className="btn-secondary text-sm">
                    Join
                  </Link>
                )}
              </li>
            ))}
          </ul>
        )}
      </section>
    </>
  );
}
