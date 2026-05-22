import { useState } from "react";
import { useAuthStore } from "../store/authStore";
import { updateProfile, uploadAvatar } from "../api/usersApi";
import Alert from "../components/ui/Alert";

export default function Profile() {
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const [name, setName] = useState(user?.name || "");
  const [bio, setBio] = useState(user?.bio || "");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSave = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      const { data } = await updateProfile({ name, bio });
      setUser(data.user);
      setSuccess("Profile updated");
    } catch (err) {
      setError(err.response?.data?.message || "Update failed");
    } finally {
      setLoading(false);
    }
  };

  const handleAvatar = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setError("");
    try {
      const { data } = await uploadAvatar(file);
      setUser({ ...user, avatar: data.avatar });
      setSuccess("Avatar updated");
    } catch (err) {
      setError(err.response?.data?.message || "Upload failed (Cloudinary required)");
    }
  };

  return (
    <>
      <header className="mb-8">
        <h1 className="text-2xl font-bold text-white sm:text-3xl">Profile</h1>
        <p className="text-slate-400">{user?.email}</p>
      </header>

      <div className="card max-w-lg space-y-4">
        <Alert message={error} />
        {success && <p className="text-sm text-emerald-400">{success}</p>}

        {user?.avatar?.url && (
          <img src={user.avatar.url} alt="" className="h-20 w-20 rounded-full object-cover" />
        )}

        <label className="block">
          <span className="mb-1 text-sm text-slate-400">Avatar</span>
          <input type="file" accept="image/*" onChange={handleAvatar} className="text-sm text-slate-300" />
        </label>

        <form onSubmit={handleSave} className="space-y-4">
          <label className="block">
            <span className="mb-1 text-sm text-slate-400">Name</span>
            <input className="input-field" value={name} onChange={(e) => setName(e.target.value)} required />
          </label>
          <label className="block">
            <span className="mb-1 text-sm text-slate-400">Bio</span>
            <textarea className="input-field min-h-[100px]" value={bio} onChange={(e) => setBio(e.target.value)} />
          </label>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? "Saving..." : "Save"}
          </button>
        </form>
      </div>
    </>
  );
}
