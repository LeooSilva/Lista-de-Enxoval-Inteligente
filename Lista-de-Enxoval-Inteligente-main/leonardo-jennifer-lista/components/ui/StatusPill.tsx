import { cn } from "@/lib/cn";
import { STATUS_LABELS, type GiftStatus } from "@/types/gift";

const statusClasses: Record<GiftStatus, string> = {
  available: "border-ink/10 bg-white/80 text-ink",
  reserved: "border-mist/50 bg-mist/20 text-stone",
  purchased: "border-ink bg-ink text-paper",
};

export default function StatusPill({ status }: { status: GiftStatus }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-3 py-1 text-[11px] font-medium uppercase tracking-[0.2em]",
        statusClasses[status],
      )}
    >
      {STATUS_LABELS[status]}
    </span>
  );
}
