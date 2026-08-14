import Image from "next/image";
import { cn } from "@/lib/cn";

export default function LogoMark({ compact = false }: { compact?: boolean }) {
  return (
    <div
      className={cn(
        "mx-auto flex items-center justify-center rounded-[2.5rem] border border-white/80 bg-white/65 shadow-soft backdrop-blur-xl",
        compact ? "h-24 w-32 p-4" : "h-44 w-56 p-6 sm:h-52 sm:w-72 sm:p-8",
      )}
      aria-label="Logo Leonardo e Jennifer"
    >
      <Image
        src="/logo-lj.png"
        alt="Logo Leonardo e Jennifer"
        width={526}
        height={460}
        priority={!compact}
        className="h-full w-full object-contain"
      />
    </div>
  );
}
