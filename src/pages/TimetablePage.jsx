import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { AlertTriangle, Info, Wand2, RotateCcw } from "lucide-react";
import { fetchTimetable, resolveConflicts, resetTimetable, selectConflictIds } from "../features/schedule/scheduleSlice";
import { toastAdd } from "../features/notifications/notificationsSlice";
import Skeleton from "../components/common/Skeleton";
import ErrorBanner from "../components/common/ErrorBanner";

const DAYS = ["Mon", "Tue", "Wed", "Thu", "Fri"];

export default function TimetablePage() {
  const dispatch = useDispatch();
  const schedule = useSelector((s) => s.schedule);
  const conflicts = useSelector(selectConflictIds);
  const [view, setView] = useState("week");
  const [day, setDay] = useState("Mon");

  useEffect(() => { dispatch(fetchTimetable()); }, [dispatch]);

  if (schedule.status === "failed") return <ErrorBanner message={`Couldn't load timetable: ${schedule.error}`} onRetry={() => dispatch(fetchTimetable())} />;
  if (schedule.status !== "succeeded") return <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>;

  const rows = view === "week" ? schedule.items : schedule.items.filter((t) => t.day === day);
  const hasBeenAutoFixed = schedule.lastAutoFix.length > 0;

  const runAutoFix = () => {
    const before = conflicts.size;
    dispatch(resolveConflicts());
    dispatch(toastAdd({
      kind: "success",
      title: before > 0 ? "Conflicts resolved" : "No conflicts found",
      body: before > 0 ? "Clashing sessions were moved to free rooms." : "Timetable was already conflict-free.",
    }));
  };

  const runReset = () => {
    dispatch(resetTimetable());
    dispatch(toastAdd({ kind: "success", title: "Timetable reset", body: "Restored to the original schedule." }));
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-[20px] font-semibold">Timetable</h1>
          <p className="text-[13px] text-muted">Room conflicts are flagged automatically.</p>
        </div>
        <div className="flex items-center gap-2 flex-wrap">
          {view === "day" && (
            <select value={day} onChange={(e) => setDay(e.target.value)} className="focus-ring text-[12px] rounded-lg border border-line bg-transparent px-2 py-1.5">
              {DAYS.map((d) => <option key={d} value={d} className="bg-panel">{d}</option>)}
            </select>
          )}
          <div className="flex rounded-lg border border-line overflow-hidden text-[12px]">
            {["day", "week"].map((v) => (
              <button key={v} onClick={() => setView(v)} className={`focus-ring px-3 py-1.5 capitalize ${view === v ? "text-white bg-accent" : "text-muted"}`}>{v}</button>
            ))}
          </div>
          <button onClick={runAutoFix} disabled={conflicts.size === 0}
            className="focus-ring inline-flex items-center gap-1.5 text-[12px] rounded-lg border border-line px-3 py-1.5 hover:bg-white/5 disabled:opacity-40 disabled:cursor-not-allowed">
            <Wand2 size={13} /> Auto-fix conflicts
          </button>
          {hasBeenAutoFixed && (
            <button onClick={runReset} className="focus-ring inline-flex items-center gap-1.5 text-[12px] rounded-lg border border-line px-3 py-1.5 hover:bg-white/5">
              <RotateCcw size={13} /> Reset
            </button>
          )}
        </div>
      </div>

      <div className="rounded-xl border border-line bg-panel overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] text-muted border-b border-line">
              <th className="px-4 py-2.5 font-medium">Day</th>
              <th className="px-4 py-2.5 font-medium">Time</th>
              <th className="px-4 py-2.5 font-medium">Subject</th>
              <th className="px-4 py-2.5 font-medium">Room</th>
              <th className="px-4 py-2.5 font-medium">Teacher</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((t) => {
              const conflicted = conflicts.has(t.id);
              return (
                <tr key={t.id} className={`border-b border-line last:border-0 ${conflicted ? "bg-[#2a1414]/60" : ""}`}>
                  <td className="px-4 py-2.5">{t.day}</td>
                  <td className="px-4 py-2.5 font-mono text-[12px]">{t.start}–{t.end}</td>
                  <td className="px-4 py-2.5 font-medium">{t.subject}</td>
                  <td className="px-4 py-2.5 flex items-center gap-1.5">{t.room}{conflicted && <AlertTriangle size={13} className="text-[#ff8f8f]" aria-label="Room conflict" />}</td>
                  <td className="px-4 py-2.5 text-muted">{t.teacher}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {conflicts.size > 0 && (
        <div className="flex items-center gap-2 text-[12px] text-[#ffb3b3]"><Info size={13} /> {conflicts.size} sessions share a room at an overlapping time.</div>
      )}
      {hasBeenAutoFixed && (
        <div className="rounded-xl border border-line bg-panel p-4">
          <h2 className="text-[13px] font-semibold mb-2">Last auto-fix</h2>
          <ul className="space-y-1 font-mono text-[11.5px] text-muted">
            {schedule.lastAutoFix.map((m) => (
              <li key={m.id}>{m.day} — {m.subject} moved from <span className="text-ink">{m.from}</span> to <span className="text-ink">{m.to}</span></li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}