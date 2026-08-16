const MAP = {
  Low: "bg-[#0f2b26] text-[#5fd9b8] border-[#1f5b4d]",
  Medium: "bg-[#33260c] text-[#e8b355] border-[#5c4519]",
  High: "bg-[#3a1414] text-[#ff8f8f] border-[#7a2b2b]",
};

export default function RiskBadge({ tier }) {
  return (
    <span className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-semibold tracking-wide ${MAP[tier]}`}>
      {tier}
    </span>
  );
}