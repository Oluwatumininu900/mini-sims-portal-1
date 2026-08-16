export default function EmptyState({ icon: Icon, title, body }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 rounded-xl border border-dashed border-line py-14 text-center">
      <Icon size={22} className="text-muted" />
      <div className="text-[14px] font-medium text-ink">{title}</div>
      <div className="text-[13px] text-muted max-w-xs">{body}</div>
    </div>
  );
}