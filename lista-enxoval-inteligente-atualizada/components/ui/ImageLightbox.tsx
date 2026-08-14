"use client";

import Image from "next/image";
import Modal from "@/components/ui/Modal";

export default function ImageLightbox({
  src,
  alt,
  onClose,
}: {
  /** null = fechado. Passar a URL abre o visualizador com essa imagem. */
  src: string | null;
  alt: string;
  onClose: () => void;
}) {
  return (
    <Modal open={Boolean(src)} onClose={onClose} maxWidthClassName="max-w-3xl">
      <div className="flex items-start justify-between gap-4">
        <p className="truncate text-sm font-medium text-stone">{alt}</p>
        <button
          type="button"
          onClick={onClose}
          className="focus-ring shrink-0 rounded-full bg-white/70 px-4 py-2 text-sm text-stone transition hover:text-ink"
        >
          Fechar
        </button>
      </div>

      <div className="relative mt-4 aspect-square w-full overflow-hidden rounded-[1.5rem] bg-white/40 sm:aspect-[4/3]">
        {src ? (
          <Image
            src={src}
            alt={alt}
            fill
            sizes="(min-width: 640px) 640px, 90vw"
            className="object-contain"
            priority
          />
        ) : null}
      </div>
    </Modal>
  );
}
