import { Check, WifiOff, X, RefreshCw } from "lucide-react";
import { useDispatch } from "react-redux";
import { toastRemove } from "../../features/notifications/notificationsSlice";

export default function ToastStack({ toasts, retryHandlers }) {
  const dispatch = useDispatch();
  return (
    <div className="fixed bottom-5 right-5 flex flex-col gap-2 z-50">
      {toasts.map((toast) => {
        const isErr = toast.kind === "error";
        const retry = toast.onRetryTag ? retryHandlers[toast.onRetryTag] : null;
        return (
          <div key={toast.id} role="status" className={`flex items-start gap-2.5 rounded-lg border px-3.5 py-3 shadow-lg backdrop-blur-sm min-w-[260px] max-w-sm
            ${isErr ? "bg-[#3a1414]/95 border-[#7a2b2b] text-[#ffd8d8]" : "bg-[#0f2b26]/95 border-[#1f5b4d] text-[#c9f5e8]"}`}>
            {isErr ? <WifiOff size={16} className="mt-0.5 shrink-0" /> : <Check size={16} className="mt-0.5 shrink-0" />}
            <div className="flex-1 text-[13px] leading-snug">
              <div className="font-medium">{toast.title}</div>
              {toast.body && <div className="opacity-80 mt-0.5">{toast.body}</div>}
              {retry && (
                <button onClick={retry} className="focus-ring mt-1.5 inline-flex items-center gap-1 text-[12px] font-medium underline underline-offset-2 hover:opacity-80">
                  <RefreshCw size={11} /> Retry
                </button>
              )}
            </div>
            <button onClick={() => dispatch(toastRemove(toast.id))} aria-label="Dismiss notification" className="focus-ring opacity-60 hover:opacity-100">
              <X size={14} />
            </button>
          </div>
        );
      })}
    </div>
  );
}