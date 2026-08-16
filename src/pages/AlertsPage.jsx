import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Info, MessageSquarePlus, CheckCircle2, X } from "lucide-react";
import { fetchStudents } from "../features/students/studentsSlice";
import { scoreStudent } from "../features/risk/riskUtils";
import { markReviewed } from "../features/reviews/reviewsSlice";
import { toastAdd } from "../features/notifications/notificationsSlice";
import Skeleton from "../components/common/Skeleton";
import RiskBadge from "../components/common/RiskBadge";
import ErrorBanner from "../components/common/ErrorBanner";

export default function AlertsPage() {
  const dispatch = useDispatch();
  const students = useSelector((s) => s.students);
  const reviews = useSelector((s) => s.reviews.byStudentId);
  const [mode, setMode] = useState("rule");
  const [reviewingId, setReviewingId] = useState(null);
  const [note, setNote] = useState("");

  useEffect(() => { dispatch(fetchStudents()); }, [dispatch]);

  if (students.status === "failed") return <ErrorBanner message={`Couldn't load risk data: ${students.error}`} onRetry={() => dispatch(fetchStudents())} />;
  if (students.status !== "succeeded") return <div className="space-y-2">{Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>;

  const scored = students.list.map((s) => ({ ...s, risk: scoreStudent(s) })).sort((a, b) => b.risk.score - a.risk.score);
  const reviewingStudent = students.list.find((s) => s.id === reviewingId);

  const submitReview = (e) => {
    e.preventDefault();
    dispatch(markReviewed({ studentId: reviewingId, note: note.trim() || "Reviewed — no note added." }));
    dispatch(toastAdd({ kind: "success", title: "Marked as reviewed", body: `${reviewingId} follow-up logged.` }));
    setReviewingId(null);
    setNote("");
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="font-display text-[20px] font-semibold">Smart Alerts &amp; Risk Scoring</h1>
          <p className="text-[13px] text-muted">Flags students at risk from low attendance, unpaid fees and lateness.</p>
        </div>
        <div className="flex rounded-lg border border-line overflow-hidden text-[12px]">
          {[{ k: "rule", l: "Rule-based" }, { k: "api", l: "API-integrated" }].map((o) => (
            <button key={o.k} onClick={() => setMode(o.k)} className={`focus-ring px-3 py-1.5 ${mode === o.k ? "text-white bg-accent" : "text-muted"}`}>{o.l}</button>
          ))}
        </div>
      </div>

      {mode === "api" && (
        <div className="flex items-center gap-2 text-[12px] rounded-lg border border-line px-3 py-2 text-muted">
          <Info size={13} /> Demo mode: scores below still use the local rule engine (riskUtils.js), standing in for an
          anonymized-metrics call to a scoring API — swap `scoreStudent` for a thunk when a real endpoint is wired up.
        </div>
      )}

      <div className="rounded-xl border border-line bg-panel overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] text-muted border-b border-line">
              <th className="px-4 py-2.5 font-medium">Student</th>
              <th className="px-4 py-2.5 font-medium">Attendance</th>
              <th className="px-4 py-2.5 font-medium">Balance</th>
              <th className="px-4 py-2.5 font-medium">Late flags</th>
              <th className="px-4 py-2.5 font-medium">Score</th>
              <th className="px-4 py-2.5 font-medium">Tier</th>
              <th className="px-4 py-2.5 font-medium">Guidance</th>
              <th className="px-4 py-2.5 font-medium">Status</th>
              <th className="px-4 py-2.5 font-medium text-right">Action</th>
            </tr>
          </thead>
          <tbody>
            {scored.map((s) => {
              const review = reviews[s.id];
              return (
                <tr key={s.id} className="border-b border-line last:border-0 align-top">
                  <td className="px-4 py-2.5 font-medium">{s.name}</td>
                  <td className="px-4 py-2.5">{s.attendancePct}%</td>
                  <td className="px-4 py-2.5 font-mono">₦{s.feeBalance.toLocaleString()}</td>
                  <td className="px-4 py-2.5">{s.lateCount}</td>
                  <td className="px-4 py-2.5 font-mono">{s.risk.score}</td>
                  <td className="px-4 py-2.5"><RiskBadge tier={s.risk.tier} /></td>
                  <td className="px-4 py-2.5 text-muted text-[12px] max-w-[200px]">{s.risk.guidance}</td>
                  <td className="px-4 py-2.5">
                    {review ? (
                      <span className="inline-flex items-center gap-1 text-[11px] text-[#5fd9b8]"><CheckCircle2 size={12} /> Reviewed</span>
                    ) : (
                      <span className="text-[11px] text-muted">Needs review</span>
                    )}
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    <button onClick={() => { setReviewingId(s.id); setNote(review?.note || ""); }}
                      className="focus-ring inline-flex items-center gap-1 text-[11px] rounded-md border border-line px-2 py-1 hover:bg-white/5">
                      <MessageSquarePlus size={12} /> {review ? "Update" : "Review"}
                    </button>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {reviewingStudent && (
        <div className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4" role="dialog" aria-modal="true" aria-label="Log follow-up">
          <form onSubmit={submitReview} className="w-full max-w-sm rounded-xl border border-line bg-panel p-5">
            <div className="flex items-center justify-between mb-1">
              <h2 className="text-[15px] font-semibold">Log follow-up</h2>
              <button type="button" onClick={() => setReviewingId(null)} aria-label="Close" className="focus-ring text-muted"><X size={16} /></button>
            </div>
            <p className="text-[12.5px] text-muted mb-4">{reviewingStudent.name} · risk tier {scoreStudent(reviewingStudent).tier}</p>
            <label className="block text-[12px] font-medium mb-1" htmlFor="note">Note (optional)</label>
            <textarea id="note" autoFocus value={note} onChange={(e) => setNote(e.target.value)} rows={3}
              className="focus-ring w-full rounded-lg border border-line px-3 py-2 text-[13px] bg-transparent"
              placeholder="e.g. Called guardian, agreed a payment plan." />
            <div className="flex justify-end gap-2 mt-3">
              <button type="button" onClick={() => setReviewingId(null)} className="focus-ring text-[12px] px-3 py-1.5 rounded-lg border border-line">Cancel</button>
              <button type="submit" className="focus-ring text-[12px] px-3 py-1.5 rounded-lg text-white font-medium bg-accent">Mark as reviewed</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}