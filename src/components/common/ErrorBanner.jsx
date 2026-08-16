import { RefreshCw, WifiOff } from "lucide-react";

export default function ErrorBanner({ message, onRetry }) {
  return (
    <div role="alert" className="flex items-center justify-between gap-3 rounded-xl border border-[#7a2b2b] bg-[#2a1414] px-4 py-3 text-[#ffd8d8]">
      <div className="flex items-center gap-2 text-[13px]"><WifiOff size={16} /> {message}</div>
      <button onClick={onRetry} className="focus-ring inline-flex items-center gap-1.5 rounded-md bg-[#7a2b2b] px-2.5 py-1.5 text-[12px] font-medium hover:bg-[#8f3232] transition-colors">
        <RefreshCw size={12} /> Retry
      </button>
    </div>
  );
}