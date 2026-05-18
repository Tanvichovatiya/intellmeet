import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore";

export default function Navbar({ onMenuClick }) {
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const handleLogout = async () => {
    try {
      const { logout: apiLogout } = await import("../../api/authApi");
      await apiLogout();
    } catch {
      /* ignore */
    }
    logout();
  };

  return (
    <header className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-slate-800 bg-slate-950/90 px-4 backdrop-blur lg:px-6">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 lg:hidden"
          aria-label="Open menu"
        >
          ☰
        </button>
        <Link to="/dashboard" className="flex items-center gap-2 font-bold text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-brand-600 text-sm">
            IM
          </span>
          <span className="hidden sm:inline">Intellmeet</span>
        </Link>
      </div>

      <div className="flex items-center gap-3">
        <span className="hidden text-sm text-slate-400 sm:inline">{user?.email}</span>
        <button type="button" onClick={handleLogout} className="btn-secondary text-xs sm:text-sm">
          Logout
        </button>
      </div>
    </header>
  );
}
