export default function FinanceCard({
  label,
  value,
  context,
}: {
  label: string;
  value: string;
  context?: string;
}) {
  return (
    <div className="glass-panel rounded-[1.75rem] p-5">
      <p className="text-xs font-semibold uppercase tracking-[0.24em] text-ash">{label}</p>
      <p className="mt-2 font-display text-3xl leading-none tracking-[-0.03em] text-ink sm:text-4xl">{value}</p>
      {context ? <p className="mt-2 text-xs text-stone">{context}</p> : null}
    </div>
  );
}
