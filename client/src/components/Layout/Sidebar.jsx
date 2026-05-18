import { NavLink } from "react-router-dom";

const links = [
  { to: "/dashboard", label: "Dashboard", icon: "📊" },
  { to: "/meetings", label: "Meetings", icon: "📹" },
  { to: "/teams", label: "Teams", icon: "👥" },
  { to: "/profile", label: "Profile", icon: "⚙️" },
];

export default function Sidebar({ onNavigate }) {
  return (
    <nav className="flex flex-col gap-1 p-4">
      {links.map(({ to, label, icon }) => (
        <NavLink
          key={to}
          to={to}
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition ${
              isActive
                ? "bg-brand-600/20 text-brand-300"
                : "text-slate-400 hover:bg-slate-800 hover:text-slate-200"
            }`
          }
        >
          <span aria-hidden>{icon}</span>
          {label}
        </NavLink>
      ))}
    </nav>
  );
}
