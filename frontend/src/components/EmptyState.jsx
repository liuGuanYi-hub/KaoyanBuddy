export default function EmptyState({ title, description, action }) {
  return (
    <div className="rounded-[22px] border border-dashed border-[#121214]/15 bg-[#f4f4f1]/80 px-6 py-9 text-center">
      <p className="text-sm font-semibold text-[#121214]">{title}</p>
      {description && <p className="mt-1 text-xs text-[#686866]">{description}</p>}
      {action && <div className="mt-4">{action}</div>}
    </div>
  );
}
