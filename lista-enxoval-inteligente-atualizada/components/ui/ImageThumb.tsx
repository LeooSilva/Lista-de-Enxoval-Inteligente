"use client";

import Image from "next/image";
import { cn } from "@/lib/cn";

const SIZE_CLASSES = {
  sm: "h-14 w-14",
  md: "h-20 w-20",
  lg: "h-28 w-28",
} as const;

export default function ImageThumb({
  src,
  alt,
  size = "md",
  onClick,
  className,
}: {
  /** URL pública da imagem, ou undefined/null quando o item ainda não tem foto. */
  src?: string | null;
  alt: string;
  size?: keyof typeof SIZE_CLASSES;
  onClick?: () => void;
  className?: string;
}) {
  const shell = cn(
    "relative shrink-0 overflow-hidden rounded-2xl border border-white/70 bg-white/60 shadow-hairline",
    SIZE_CLASSES[size],
    className,
  );

  const content = src ? (
    <Image src={src} alt={alt} fill sizes="112px" className="object-cover" />
  ) : (
    <PlaceholderIcon />
  );

  if (!onClick) {
    return (
      <div className={shell} role="img" aria-label={src ? alt : `${alt} — sem foto`}>
        {content}
      </div>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        shell,
        "focus-ring transition duration-300 hover:-translate-y-0.5 hover:shadow-soft",
      )}
      aria-label={src ? `Ver foto de ${alt}` : `${alt} ainda não tem foto`}
    >
      {content}
    </button>
  );
}

function PlaceholderIcon() {
  return (
    <div className="flex h-full w-full items-center justify-center text-ash/70" aria-hidden="true">
      <svg width="28%" height="28%" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <rect x="3" y="5" width="18" height="14" rx="3" />
        <circle cx="9" cy="10.5" r="1.75" />
        <path d="M21 16.5l-5.2-5.2a2 2 0 0 0-2.83 0L5 19" strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
