"use client";

import { useEffect, useRef, type ReactNode } from "react";

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea:not([disabled]), input:not([disabled]), select:not([disabled]), [tabindex]:not([tabindex="-1"])';

export default function Modal({
  open,
  onClose,
  children,
  maxWidthClassName = "max-w-lg",
}: {
  open: boolean;
  onClose: () => void;
  children: ReactNode;
  /** Sobrescreve a largura máxima padrão (max-w-lg) — útil pro visualizador de imagem. */
  maxWidthClassName?: string;
}) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return;

    // Guarda quem tinha o foco antes de abrir, pra devolver ao fechar.
    const triggerElement = document.activeElement as HTMLElement | null;
    const containerEl = containerRef.current;

    // Se nada dentro do modal já pegou o foco sozinho (ex.: um input com
    // autoFocus), focamos o próprio container como padrão seguro.
    if (containerEl && !containerEl.contains(document.activeElement)) {
      containerEl.focus();
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        onCloseRef.current();
        return;
      }

      if (event.key === "Tab" && containerEl) {
        const focusables = Array.from(
          containerEl.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR),
        );
        if (focusables.length === 0) return;

        const first = focusables[0];
        const last = focusables[focusables.length - 1];

        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first.focus();
        }
      }
    }

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKeyDown);

    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", handleKeyDown);
      triggerElement?.focus?.();
    };
    // Depende só de `open` de propósito: se o pai passar um onClose novo a
    // cada render, não queremos reabrir o trap e roubar o foco de volta.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center px-4 py-6">
      <button
        aria-label="Fechar modal"
        className="absolute inset-0 bg-ink/30 backdrop-blur-sm"
        onClick={onClose}
      />
      <div
        ref={containerRef}
        tabIndex={-1}
        role="dialog"
        aria-modal="true"
        className={`relative w-full ${maxWidthClassName} animate-fadeIn rounded-[2rem] border border-white/75 bg-paper/95 p-5 shadow-lift backdrop-blur-2xl outline-none sm:p-7`}
      >
        {children}
      </div>
    </div>
  );
}
