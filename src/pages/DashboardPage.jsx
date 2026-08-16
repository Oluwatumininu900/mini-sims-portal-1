import { useEffect } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Wallet, CalendarCheck, Clock, Bell, AlertTriangle } from "lucide-react";
import { fetchStudents } from "../features/students/studentsSlice";
import { fetchNotifications } from "../features/notifications/notificationsSlice";
import { fetchInvoices, selectBalanceForStudent } from "../features/finance/financeSlice";
import { scoreStudent } from "../features/risk/riskUtils";
import Skeleton from "../components/common/Skeleton";
import RiskBadge from "../components/common/RiskBadge";
import ErrorBanner from "../components/common/ErrorBanner";
import { Link } from "react-router-dom";

function Card({ label, value, icon: Icon, trend, accent }) {
  return (
    <div className="rounded-xl border border-line bg-panel p-4 relative overflow-hidden">
      <div className="absolute left-0 top-0 bottom-0 w-[3px]" style={{ background: accent }} />
      <div className="flex items-start justify-between pl-2">
        <div>
          <div className="text-[12px] text-muted mb-1">{label}</div>
          <div className="font-display text-[24px] font-semibold">{value}</div>
        </div>
        <Icon size={17} className="text-muted mt-1" />
      </div>
      {trend && <div className="pl-2 mt-2 text-[11px] text-accent2">{trend}</div>}
    </div>
  );
}

export default function DashboardPage() {
  const dispatch = useDispatch();
  const students = useSelector((s) => s.students);
  const finance = useSelector((s) => s.finance);
  const notifications = useSelector((s) => s.notifications);

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchInvoices());
    dispatch(fetchNotifications());
  }, [dispatch]);

  const loading = students.status === "loading" || students.status === "idle";
  if (students.status === "failed") return <ErrorBanner message={`Couldn't load overview: ${students.error}`} onRetry={() => dispatch(fetchStudents())} />;
  if (loading) return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
      {Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-[92px]" />)}
    </div>
  );

  const list = students.list;
  const avgAttendance = list.length ? Math.round(list.reduce((a, s) => a + s.attendancePct, 0) / list.length) : 0;
  const totalDue = list.reduce((a, s) => a + selectBalanceForStudent({ finance }, s.id), 0);
  const highRisk = list.filter((s) => scoreStudent(s).tier === "High").length;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-display text-[20px] font-semibold">Overview</h1>
        <p className="text-[13px] text-muted">Live snapshot across attendance, fees and today's schedule.</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card label="Fees due" value={`₦${totalDue.toLocaleString()}`} icon={Wallet} accent="#5b7cfa" />
        <Card label="Attendance rate" value={`${avgAttendance}%`} icon={CalendarCheck} accent="#22c3a6" trend={avgAttendance >= 85 ? "On target" : "Below target"} />
        <Card label="Next class" value="Physics · 09:00" icon={Clock} accent="#e8b355" />
        <Card label="Unread notifications" value={notifications.items.filter((n) => !n.read).length} icon={Bell} accent="#ff8f8f" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="lg:col-span-2 rounded-xl border border-line bg-panel p-4">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-[13px] font-semibold">At-a-glance roster</h2>
            <Link to="/attendance" className="focus-ring text-[12px] text-accent hover:underline">Open attendance →</Link>
          </div>
          <div className="space-y-2">
            {list.slice(0, 6).map((s) => (
              <div key={s.id} className="flex items-center justify-between text-[13px] py-1.5 border-b border-line last:border-0">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-[11px] text-muted">{s.id}</span>
                  <span>{s.name}</span>
                </div>
                <div className="flex items-center gap-3 text-[12px] text-muted">
                  <span>{s.attendancePct}% present</span>
                  <RiskBadge tier={scoreStudent(s).tier} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-xl border border-line bg-panel p-4">
          <h2 className="text-[13px] font-semibold mb-3">Notifications</h2>
          <ul className="space-y-2.5">
            {notifications.items.map((n) => (
              <li key={n.id} className="flex items-start gap-2 text-[12.5px]">
                <span className={`w-1.5 h-1.5 rounded-full mt-1.5 shrink-0 ${n.read ? "bg-line" : "bg-accent2"}`} />
                <span className={n.read ? "text-muted" : ""}>{n.text}</span>
              </li>
            ))}
          </ul>
          {highRisk > 0 && (
            <div className="mt-3 flex items-center gap-1.5 text-[11.5px] rounded-lg border px-2.5 py-2 border-[#7a2b2b] bg-[#2a1414] text-[#ffb3b3]">
              <AlertTriangle size={13} /> {highRisk} student{highRisk > 1 ? "s" : ""} flagged high risk
            </div>
          )}
        </div>
      </div>
    </div>
  );
}