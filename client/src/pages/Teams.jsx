import { useEffect, useState } from "react";
import { createTeam, getTeams, inviteMember } from "../api/teamsApi";
import Alert from "../components/ui/Alert";
import Spinner from "../components/ui/Spinner";

export default function Teams() {
  const [teams, setTeams] = useState([]);
  const [name, setName] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [selectedTeam, setSelectedTeam] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [msg, setMsg] = useState("");

  const load = () => {
    setLoading(true);
    getTeams()
      .then(({ data }) => setTeams(data.data || []))
      .catch(() => setError("Failed to load teams"))
      .finally(() => setLoading(false));
  };

  useEffect(() => {
    load();
  }, []);

  const handleCreate = async (e) => {
    e.preventDefault();
    try {
      await createTeam({ name });
      setName("");
      load();
      setMsg("Team created");
    } catch (err) {
      setError(err.response?.data?.message || "Could not create team");
    }
  };

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await inviteMember(selectedTeam, { email: inviteEmail });
      setInviteEmail("");
      setMsg("Invite sent");
    } catch (err) {
      setError(err.response?.data?.message || "Could not send invite");
    }
  };

  return (
    <>
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Teams</h1>
        <p className="text-slate-400">Workspaces and invitations</p>
      </header>

      <Alert message={error} />
      {msg && <p className="mb-4 text-sm text-emerald-400">{msg}</p>}

      <form onSubmit={handleCreate} className="card mb-6 flex flex-col gap-3 sm:flex-row">
        <input className="input-field flex-1" placeholder="Team name" value={name} onChange={(e) => setName(e.target.value)} required />
        <button type="submit" className="btn-primary shrink-0">
          Create team
        </button>
      </form>

      <form onSubmit={handleInvite} className="card mb-6 space-y-3">
        <h2 className="font-semibold text-white">Invite member</h2>
        <select className="input-field" value={selectedTeam} onChange={(e) => setSelectedTeam(e.target.value)} required>
          <option value="">Select team</option>
          {teams.map((t) => (
            <option key={t._id} value={t._id}>
              {t.name}
            </option>
          ))}
        </select>
        <input type="email" className="input-field" placeholder="Email" value={inviteEmail} onChange={(e) => setInviteEmail(e.target.value)} required />
        <button type="submit" className="btn-secondary w-fit">
          Send invite
        </button>
      </form>

      {loading ? (
        <div className="flex justify-center py-12">
          <Spinner />
        </div>
      ) : (
        <ul className="grid gap-4 sm:grid-cols-2">
          {teams.map((t) => (
            <li key={t._id} className="card">
              <h3 className="font-semibold text-white">{t.name}</h3>
              <p className="text-sm text-slate-400">{t.slug}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
