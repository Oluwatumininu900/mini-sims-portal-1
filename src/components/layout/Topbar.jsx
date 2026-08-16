import { Search, Bell, CircleUserRound } from "lucide-react";
import { useSelector } from "react-redux";

export default function Topbar() {
  const role = useSelector((s) => s.session.role);
  const notifications = useSelector((s) => s.notifications.items);
  const unread = notifications.filter((n) => !n.read).length;

  return (
    <header className="flex items-center justify-between gap-4 border-b border-line bg-panel px-5 py-3.5">
      <div className="flex items-center gap-2 flex-1 max-w-sm rounded-lg border border-line bg-panel2 px-3 py-1.5">
        <Search size={14} className="text-muted" />
        <input placeholder="Search students, invoices…" className="focus-ring bg-transparent text-[13px] outline-none w-full placeholder:text-muted" />
      </div>
      <div className="flex items-center gap-3">
        <button className="focus-ring relative p-2 rounded-lg hover:bg-white/5" aria-label={`Notifications, ${unread} unread`}>
          <Bell size={16} />
          {unread > 0 && <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-accent2" />}
        </button>
        <div className="flex items-center gap-2 pl-3 border-l border-line">
          <div className="w-7 h-7 rounded-full grid place-items-center text-[11px] font-semibold bg-panel2 border border-line">
            <CircleUserRound size={15} />
          </div>
          <div className="text-[12px] leading-tight">
            <div className="font-medium capitalize">{role} User</div>
            <div className="text-muted capitalize">{role}</div>
          </div>
        </div>
      </div>
    </header>
  );
}