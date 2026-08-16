import { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Wallet, Plus, ReceiptText, X } from "lucide-react";
import { fetchStudents } from "../features/students/studentsSlice";
import { fetchInvoices, recordPayment, recordPaymentOptimistic, rollbackPayment, selectBalanceForStudent } from "../features/finance/financeSlice";
import { toastAdd } from "../features/notifications/notificationsSlice";
import Skeleton from "../components/common/Skeleton";
import EmptyState from "../components/common/EmptyState";
import ErrorBanner from "../components/common/ErrorBanner";

export default function FeesPage() {
  const dispatch = useDispatch();
  const role = useSelector((s) => s.session.role);
  const students = useSelector((s) => s.students);
  const finance = useSelector((s) => s.finance);
  const state = useSelector((s) => s);
  const [payingFor, setPayingFor] = useState(null);
  const [receiptFor, setReceiptFor] = useState(null);
  const [amount, setAmount] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    dispatch(fetchStudents());
    dispatch(fetchInvoices());
  }, [dispatch]);

  const loading = students.status !== "succeeded" || finance.status === "loading";
  if (finance.status === "failed") return <ErrorBanner message={`Couldn't load invoices: ${finance.error}`} onRetry={() => dispatch(fetchInvoices())} />;
  if (loading) return <div className="space-y-2">{Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-11" />)}</div>;
  if (!students.list.length) return <EmptyState icon={Wallet} title="No invoices found" body="Fee records will appear here once billing syncs." />;

  const target = students.list.find((s) => s.id === payingFor);
  const invoicesFor = (studentId) => finance.invoices.filter((i) => i.studentId === studentId);
  const targetBalance = target ? selectBalanceForStudent(state, target.id) : 0;

  const submitPayment = (e) => {
    e.preventDefault();
    const val = Number(amount);
    if (!val || val <= 0) return setError("Enter an amount greater than zero.");
    if (val > targetBalance) return setError(`Amount can't exceed the outstanding balance (₦${targetBalance.toLocaleString()}).`);
    setError("");
    const unpaidInvoice = invoicesFor(target.id).find((i) => i.status !== "paid");
    dispatch(recordPaymentOptimistic({ studentId: target.id, amount: val }));
    dispatch(recordPayment({ invoiceId: unpaidInvoice.id, studentId: target.id, amount: val })).then((action) => {
      if (action.meta.requestStatus === "rejected") {
        dispatch(rollbackPayment({ studentId: target.id, amount: val }));
        dispatch(toastAdd({ kind: "error", title: "Payment failed", body: "Balance restored." }));
      } else {
        dispatch(toastAdd({ kind: "success", title: "Payment recorded", body: `₦${val.toLocaleString()} applied to ${target.id}.` }));
      }
    });
    setPayingFor(null); setAmount("");
  };

  return (
    <div className="space-y-4">
      <div>
        <h1 className="font-display text-[20px] font-semibold">Fees</h1>
        <p className="text-[13px] text-muted">Balances, invoices and payment history.</p>
      </div>

      <div className="rounded-xl border border-line bg-panel overflow-hidden">
        <table className="w-full text-[13px]">
          <thead>
            <tr className="text-left text-[11px] text-muted border-b border-line">
              <th className="px-4 py-2.5 font-medium">Student</th>
              <th className="px-4 py-2.5 font-medium">Invoices</th>
              <th className="px-4 py-2.5 font-medium">Balance</th>
              <th className="px-4 py-2.5 font-medium text-right">Actions</th>
            </tr>
          </thead>
          <tbody>
            {students.list.map((s) => {
              const invs = invoicesFor(s.id);
              const balance = selectBalanceForStudent(state, s.id);
              return (
                <tr key={s.id} className="border-b border-line last:border-0 align-top">
                  <td className="px-4 py-2.5">
                    <div className="font-medium">{s.name}</div>
                    <div className="font-mono text-[11px] text-muted">{s.id}</div>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="space-y-1">
                      {invs.map((inv) => (
                        <div key={inv.id} className="flex items-center gap-1.5 text-[12px]">
                          <span className={`w-1.5 h-1.5 rounded-full ${inv.status === "paid" ? "bg-[#5fd9b8]" : inv.status === "partial" ? "bg-[#e8b355]" : "bg-[#ff8f8f]"}`} />
                          {inv.label} <span className="text-muted">· ₦{inv.amount.toLocaleString()}</span>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-medium font-mono">₦{balance.toLocaleString()}</td>
                  <td className="px-4 py-2.5">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => setReceiptFor(s.id)} className="focus-ring inline-flex items-center gap-1 text-[11px] rounded-md border border-line px-2 py-1 hover:bg-white/5">
                        <ReceiptText size={12} /> Receipt
                      </button>
                      {role === "admin" && balance > 0 && (
                        <button onClick={() => { setPayingFor(s.id); setAmount(""); setError(""); }} className="focus-ring inline-flex items-center gap-1 text-[11px] rounded-md px-2 py-1 text-white bg-accent">
                          <Plus size={12} /> Record payment
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {target && (
        <div className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4" role="dialog" aria-modal="true" aria-label="Record payment">
          <form onSubmit={submitPayment} className="w-full max-w-sm rounded-xl border border-line bg-panel p-5">
            <h2 className="text-[15px] font-semibold mb-1">Record payment</h2>
            <p className="text-[12.5px] text-muted mb-4">{target.name} · outstanding ₦{targetBalance.toLocaleString()}</p>
            <label className="block text-[12px] font-medium mb-1" htmlFor="amt">Amount (₦)</label>
            <input id="amt" autoFocus value={amount} onChange={(e) => setAmount(e.target.value)} type="number" min="1"
              className="focus-ring w-full rounded-lg border border-line px-3 py-2 text-[13px] bg-transparent mb-1" placeholder="0.00" />
            {error && <p role="alert" className="text-[11.5px] text-[#ff8f8f] mb-2">{error}</p>}
            <div className="flex justify-end gap-2 mt-3">
              <button type="button" onClick={() => setPayingFor(null)} className="focus-ring text-[12px] px-3 py-1.5 rounded-lg border border-line">Cancel</button>
              <button type="submit" className="focus-ring text-[12px] px-3 py-1.5 rounded-lg text-white font-medium bg-accent">Confirm payment</button>
            </div>
          </form>
        </div>
      )}

      {receiptFor && (() => {
        const s = students.list.find((x) => x.id === receiptFor);
        const invs = invoicesFor(s.id);
        const balance = selectBalanceForStudent(state, s.id);
        return (
          <div className="fixed inset-0 bg-black/60 grid place-items-center z-50 p-4" role="dialog" aria-modal="true" aria-label="Receipt preview">
            <div className="w-full max-w-sm rounded-xl border border-line bg-panel p-5">
              <div className="flex items-center justify-between mb-3">
                <h2 className="text-[15px] font-semibold">Receipt preview</h2>
                <button onClick={() => setReceiptFor(null)} aria-label="Close" className="focus-ring text-muted"><X size={16} /></button>
              </div>
              <div className="font-mono text-[12px] space-y-1.5 text-muted">
                <div className="flex justify-between"><span>Student</span><span className="text-ink">{s.name}</span></div>
                <div className="flex justify-between"><span>ID</span><span className="text-ink">{s.id}</span></div>
                {invs.map((inv) => <div key={inv.id} className="flex justify-between"><span>{inv.label}</span><span className="text-ink">₦{inv.amount.toLocaleString()}</span></div>)}
                <div className="flex justify-between border-t border-line pt-1.5 mt-1.5"><span>Balance</span><span className="text-ink">₦{balance.toLocaleString()}</span></div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}