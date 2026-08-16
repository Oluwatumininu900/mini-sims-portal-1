import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { CalendarCheck, History, Loader2 } from "lucide-react";
import { fetchStudents } from "../features/students/studentsSlice";
import { fetchAttendance, markAttendance, markOptimistic } from "../features/attendance/attendanceSlice";
import { toastAdd } from "../features/notifications/notificationsSlice";
import Skeleton from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import ErrorBanner from "../components/common/ErrorBanner";

const STATUS_STYLE = { present: "text-[#5fd9b8]", absent: "text-[#ff8f8f]", late: "text-[#e8b355]", unmarked: "text-muted" };

export default function AttendancePage() {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.session.role);
  const students = useSelector((s) => s.students);
  const attendance = useSelector((s) => s.attendance);
  const [showAudit, setShowAudit] = useState(false);
  const canEdit = role === "admin";

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchAttendance());
  }, [dispatch]);

  const onMark = (studentId, status) => {
    dispatch(markOptimistic({ studentId, status }));
    dispatch(markAttendance({ studentId, status })).then((action) => {
      if (action.meta.requestStatus === "rejected") {
        dispatch(toastAdd({ kind: "error", title: "Couldn't save attendance", body: "Change was rolled back." }));
      } else {
        dispatch(toastAdd({ kind: "success", title: "Attendance saved", body: `${studentId} marked ${status}.` }));
      }
    });
  };

  const loading = students.status !== "succeeded" || attendance.status === "loading";
  if (attendance.status === "failed") return <ErrorBanner message={`Couldn't load attendance: ${attendance.error}`} onRetry={() => dispatch(fetchAttendance())} />;
  if (loading) return <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>;
  if (!students.list.length) return <EmptyState icon={CalendarCheck} title="No students to display" body="Once records sync, students marked for today will appear here." />;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-[20px] font-semibold">Attendance</h1>
          <p className="text-[13px] text-muted">{canEdit ? "Mark today's attendance — changes save instantly." : "Your attendance record for today."}</p>
        </div>
        {canEdit && (
          <button onClick={() => setShowAudit((v) => !v)} className="focus-ring inline-flex items-center gap-1.5 text-[12px] rounded-lg border border-line px-3 py-1.5 hover:bg-white/5">
            <History size={13} /> Audit log
          </button>
        )}
      </div>

      <div className="rounded-xl border border-line bg-panel overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] text-muted border-b border-line">
              <th className="px-4 py-2.5 font-medium">Student</th>
              <th className="px-4 py-2.5 font-medium">Term %</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              {canEdit && <th className="px-4 py-2.5 font-medium text-right">Mark</th>}
            </tr>
          </thead>
          <tbody>
            {students.list.map((s) => {
              const today = attendance.byStudentId[s.id] || { status: "unmarked" };
              return (
                <tr key={s.id} className="border-b border-line last:border-0">
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{s.name}</div>
                    <div className="font-mono text-[11px] text-muted">{s.id} · {s.grade}</div>
                  </td>
                  <td className="px-4 py-2.5 text-muted">{s.attendancePct}%</td>
                  <td className={`px-4 py-2.5 font-medium capitalize ${STATUS_STYLE[today.status]}`}>
                    {today.pending ? <span className="inline-flex items-center gap-1"><Loader2 size={12} className="animate-spin" /> Saving…</span> : today.status}
                  </td>
                  {canEdit && (
                    <td className="px-4 py-2.5">
                      <div className="flex justify-end gap-1.5">
                        {["present", "late", "absent"].map((st) => (
                          <button key={st} disabled={today.pending} onClick={() => onMark(s.id, st)} aria-label={`Mark ${s.name} ${st}`}
                            className={`focus-ring text-[11px] px-2 py-1 rounded-md border transition-colors disabled:opacity-40
                              ${today.status === st ? "border-accent text-accent" : "border-line text-muted hover:text-ink"}`}>
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  )}
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {showAudit && (
        <div className="rounded-xl border border-line bg-panel p-4">
          <h2 className="text-[13px] font-semibold mb-2">Recent changes</h2>
          {attendance.auditLog.length === 0 ? (
            <p className="text-[12.5px] text-muted">No changes logged yet this session.</p>
          ) : (
            <ul className="space-y-1.5 font-mono text-[11.5px] text-muted">
              {attendance.auditLog.map((a) => <li key={a.id}>{a.at} — {a.studentId} marked <span className="text-ink">{a.status}</span></li>)}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}