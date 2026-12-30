// The frame around every page.
//  - Computers/tablets: a dark sidebar on the left.
//  - Phones: a slim top bar and a tab bar at the bottom (easy to reach with a thumb).
import { NavLink, Outlet } from "react-router-dom";
import { GitCompare, History, LayoutDashboard, Play } from "lucide-react";

const links = [
  { to: "/", label: "Home", icon: LayoutDashboard, end: true },
  { to: "/new", label: "New simulation", short: "New", icon: Play },
  { to: "/history", label: "History", icon: History },
  { to: "/compare", label: "Compare", icon: GitCompare },
];

function Logo() {
  return (
    <div className="flex items-center gap-2.5">
      <div className="grid h-9 w-9 place-items-center rounded-xl bg-fed text-white font-extrabold">F</div>
      <div className="leading-tight">
        <div className="text-lg font-extrabold text-white">FedLearn</div>
        <div className="text-[11px] text-white/60">Learn together, share no records</div>
      </div>
    </div>
  );
}

export default function MainLayout() {
  return (
    <div className="min-h-screen md:flex">
      {/* sidebar (md and up) */}
      <aside className="hidden md:flex md:w-64 md:min-h-screen md:sticky md:top-0 md:self-start md:flex-col bg-ink p-5">
        <Logo />
        <nav className="mt-8 flex flex-col gap-1">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink key={to} to={to} end={end}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm font-bold transition ${
                  isActive ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10 hover:text-white"
                }`}>
              <Icon size={18} /> {label}
            </NavLink>
          ))}
        </nav>
        <p className="mt-auto pt-8 text-xs leading-relaxed text-white/50">
          A learning tool. Public data, simulated on this computer. No real patient is involved.
        </p>
      </aside>

      {/* top bar (phones) */}
      <header className="md:hidden sticky top-0 z-20 bg-ink px-4 py-3"><Logo /></header>

      <main className="flex-1 min-w-0 px-4 py-5 pb-28 sm:px-6 md:px-10 md:py-8 md:pb-10">
        <div className="mx-auto max-w-5xl fade-in"><Outlet /></div>
      </main>

      {/* bottom tab bar (phones) */}
      <nav className="md:hidden fixed bottom-0 inset-x-0 z-30 grid grid-cols-4 border-t border-line bg-white/95 backdrop-blur pb-[env(safe-area-inset-bottom)]">
        {links.map(({ to, label, short, icon: Icon, end }) => (
          <NavLink key={to} to={to} end={end}
            className={({ isActive }) =>
              `flex flex-col items-center gap-0.5 py-2.5 text-[11px] font-bold ${isActive ? "text-fed-dark" : "text-ink-faint"}`}>
            <Icon size={20} /> {short || label}
          </NavLink>
        ))}
      </nav>
    </div>
  );
}
