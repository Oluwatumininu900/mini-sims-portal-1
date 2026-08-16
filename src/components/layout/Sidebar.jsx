import { NavLink } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { LayoutDashboard, CalendarCheck, Wallet, CalendarClock, ShieldAlert, WifiOff, CircleUserRound } from "lucide-react";
import { setRole, toggleSimulateFailure } from "../../features/session/sessionSlice";
import { setSimulateFailure } from "../../services/api";

const NAV = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard, roles: ["admin", "student"] },
  { to: "/attendance", label: "Attendance", icon: CalendarCheck, roles: ["admin", "student"] },
  { to: "/fees", label: "Fees", icon: Wallet, roles: ["admin", "student"] },
  { to: "/timetable", label: "Timetable", icon: CalendarClock, roles: ["admin", "student"] },
  { to: "/alerts", label: "Risk & Alerts", icon: ShieldAlert, roles: ["admin"] },
];

export default function Sidebar() {
  const dispatch = useDispatch();
  const { role, simulateFailure } = useSelector((s) => s.session);
  const visible = NAV.filter((n) => n.roles.includes(role));

  return (
    <aside className="hidden md:flex w-60 shrink-0 flex-col border-r border-line bg-panel px-4 py-5">
      <div className="flex items-center gap-2 px-1 mb-8">
        <div className="w-8 h-8 rounded-lg grid place-items-center font-display font-bold text-[15px]" style={{ background: "linear-gradient(135deg, #5b7cfa, #22c3a6)" }}>M</div>
        <div>
          <div className="font-display font-semibold text-[14px] leading-tight">Mini-SIMS</div>
          <div className="text-[11px] text-muted leading-tight">School Ops Portal</div>
        </div>
      </div>

      <nav aria-label="Primary" className="flex flex-col gap-1">
        {visible.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to}
            className={({ isActive }) => `focus-ring flex items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] font-medium transition-colors border-l-2
              ${isActive ? "text-white border-accent bg-accent/10" : "text-muted border-transparent hover:text-ink hover:bg-white/5"}`}>
            <Icon size={16} /> {label}
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto pt-5 border-t border-line space-y-3">
        <label className="flex items-center justify-between text-[11px] text-muted px-1">
          <span className="flex items-center gap-1.5"><WifiOff size={12} /> Simulate API failure</span>
          <input type="checkbox" checked={simulateFailure} onChange={() => { dispatch(toggleSimulateFailure()); setSimulateFailure(!simulateFailure); }} className="accent-accent" />
        </label>
        <div className="flex items-center gap-2 px-1 text-[12px] text-muted">
          <CircleUserRound size={15} />
          <select value={role} onChange={(e) => dispatch(setRole(e.target.value))} className="focus-ring bg-transparent border-none text-ink text-[12px] font-medium cursor-pointer">
            <option value="admin" className="bg-panel">Admin view</option>
            <option value="student" className="bg-panel">Student view</option>
          </select>
        </div>
      </div>
    </aside>
  );
}