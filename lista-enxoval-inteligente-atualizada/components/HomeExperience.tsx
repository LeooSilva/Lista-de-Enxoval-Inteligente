"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { heroLines, siteCopy } from "@/lib/copy";
import { cn } from "@/lib/cn";
import { ROOMS, STATUS_LABELS, VIEW_LABELS, type GiftItem, type ItemView, type Room } from "@/types/gift";
import { getPublicImageUrl } from "@/lib/storage";
import { matchesSearch } from "@/lib/text";
import LogoMark from "@/components/ui/LogoMark";
import Modal from "@/components/ui/Modal";
import ImageThumb from "@/components/ui/ImageThumb";
import ImageLightbox from "@/components/ui/ImageLightbox";
import StatusPill from "@/components/ui/StatusPill";

export default function HomeExperience() {
  const [items, setItems] = useState<GiftItem[]>([]);
  const [selectedRoom, setSelectedRoom] = useState<Room>("Sala");
  const [selectedItem, setSelectedItem] = useState<GiftItem | null>(null);
  const [lightboxItem, setLightboxItem] = useState<GiftItem | null>(null);
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ItemView>("all");
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/items", { cache: "no-store" });
      const data = (await response.json()) as GiftItem[];
      setItems(Array.isArray(data) ? data : []);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadItems();
  }, [loadItems]);

  useEffect(() => {
    if (!toast) return;
    const timeout = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timeout);
  }, [toast]);

  const roomItems = useMemo(
    () => items.filter((item) => item.room === selectedRoom),
    [items, selectedRoom],
  );

  const viewCounts = useMemo(() => {
    return {
      all: roomItems.length,
      available: roomItems.filter((item) => item.status === "available").length,
      reserved: roomItems.filter((item) => item.status === "reserved").length,
      purchased: roomItems.filter((item) => item.status === "purchased").length,
    } satisfies Record<ItemView, number>;
  }, [roomItems]);

  const filteredItems = useMemo(() => {
    return roomItems
      .filter((item) => (view === "all" ? true : item.status === view))
      .filter((item) => matchesSearch(item.name, search));
  }, [roomItems, view, search]);

  const hasActiveFilters = view !== "all" || search.trim().length > 0;

  function clearFilters() {
    setView("all");
    setSearch("");
  }

  const stats = useMemo(() => {
    const total = items.length;
    const available = items.filter((item) => item.status === "available").length;
    const reserved = items.filter((item) => item.status === "reserved").length;
    const purchased = items.filter((item) => item.status === "purchased").length;
    return { total, available, reserved, purchased };
  }, [items]);

  function updateReservedItem(item: GiftItem) {
    setItems((current) => current.map((entry) => (entry.id === item.id ? item : entry)));
    setToast("Item reservado com carinho. Obrigado! ✨");
  }

  return (
    <main className="min-h-screen overflow-hidden text-ink">
      <section className="relative flex min-h-screen items-center justify-center px-5 py-20 sm:px-8">
        <div className="absolute left-1/2 top-14 h-64 w-64 -translate-x-1/2 rounded-full bg-white/70 blur-3xl" />
        <div className="absolute right-[-6rem] top-1/4 h-72 w-72 rounded-full bg-mist/30 blur-3xl" />
        <div className="absolute bottom-16 left-[-5rem] h-72 w-72 rounded-full bg-white/70 blur-3xl" />

        <div className="relative mx-auto max-w-3xl animate-fadeIn text-center">
          <LogoMark />

          <p className="mt-10 text-xs font-semibold uppercase tracking-[0.42em] text-stone">
            {siteCopy.eyebrow}
          </p>
          <h1 className="mt-5 font-display text-5xl font-medium leading-[0.98] tracking-[-0.04em] text-ink sm:text-7xl lg:text-8xl">
            Leonardo <span className="text-stone">&</span> Jennifer
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-balance text-base leading-8 text-stone sm:text-lg">
            {siteCopy.title}
          </p>

          <div className="mx-auto mt-8 max-w-2xl rounded-[2rem] border border-white/70 bg-white/60 p-5 text-sm leading-7 text-stone shadow-soft backdrop-blur-xl sm:p-7 sm:text-base">
            {heroLines.map((line) => (
              <p key={line}>{line}</p>
            ))}
          </div>

          <div className="mt-10 flex flex-col items-center justify-center gap-3 sm:flex-row">
            <a
              href="#lista"
              className="focus-ring rounded-full bg-ink px-8 py-4 text-sm font-medium text-paper shadow-lift transition duration-300 hover:-translate-y-0.5 hover:bg-stone"
            >
              Acessar lista
            </a>
            <Link
              href="/admin"
              className="focus-ring rounded-full border border-ink/10 bg-white/50 px-8 py-4 text-sm font-medium text-stone transition duration-300 hover:-translate-y-0.5 hover:border-ink/20 hover:text-ink"
            >
              {siteCopy.adminSmallLink}
            </Link>
          </div>
        </div>
      </section>

      <section id="lista" className="mx-auto max-w-7xl px-5 pb-24 sm:px-8 lg:pb-32">
        <div className="glass-panel rounded-[2.5rem] p-5 sm:p-8 lg:p-10">
          <div className="flex flex-col gap-8 lg:flex-row lg:items-end lg:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-semibold uppercase tracking-[0.36em] text-ash">
                Lista inteligente
              </p>
              <h2 className="mt-4 font-display text-4xl font-medium tracking-[-0.03em] text-ink sm:text-5xl">
                {siteCopy.listTitle}
              </h2>
              <p className="mt-4 text-sm leading-7 text-stone sm:text-base">
                {siteCopy.listSubtitle}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
              <StatCard label="Itens" value={stats.total} />
              <StatCard label="Livres" value={stats.available} />
              <StatCard label="Reservas" value={stats.reserved} />
              <StatCard label="Adquiridos" value={stats.purchased} />
            </div>
          </div>

          <div className="soft-divider my-8" />

          <RoomTabs
            selectedRoom={selectedRoom}
            onSelect={setSelectedRoom}
            items={items}
          />

          <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <label className="relative block w-full sm:max-w-xs">
              <span className="sr-only">Pesquisar item</span>
              <svg
                className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-ash"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                aria-hidden="true"
              >
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" strokeLinecap="round" />
              </svg>
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Pesquisar item"
                className="input-shell pl-10"
              />
            </label>

            <div className="flex flex-wrap gap-2">
              {(Object.keys(VIEW_LABELS) as ItemView[]).map((key) => {
                const isSelected = view === key;
                return (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={isSelected}
                    onClick={() => setView(key)}
                    className={cn(
                      "focus-ring rounded-full px-4 py-2 text-xs font-medium transition duration-300",
                      isSelected
                        ? "bg-ink text-paper shadow-lift"
                        : "bg-white/50 text-stone hover:bg-white hover:text-ink",
                    )}
                  >
                    {VIEW_LABELS[key]} · {viewCounts[key]}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-6">
            {loading ? (
              <LoadingList />
            ) : filteredItems.length > 0 ? (
              <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
                {filteredItems.map((item, index) => (
                  <GiftCard
                    key={item.id}
                    item={item}
                    index={index}
                    onReserve={() => setSelectedItem(item)}
                    onOpenImage={() => setLightboxItem(item)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] border border-dashed border-ink/15 bg-white/40 p-10 text-center text-sm text-stone">
                <p>
                  {hasActiveFilters
                    ? "Nenhum item encontrado com esses filtros."
                    : "Nenhum item cadastrado neste cômodo ainda."}
                </p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="focus-ring mt-4 rounded-full border border-ink/10 bg-white/60 px-5 py-2 text-xs font-medium text-stone transition hover:border-ink/20 hover:text-ink"
                  >
                    Limpar filtros
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </div>
      </section>

      <footer className="px-5 pb-10 text-center text-xs uppercase tracking-[0.28em] text-ash">
        Leonardo & Jennifer · Casa nova
      </footer>

      <ReserveModal
        item={selectedItem}
        onClose={() => setSelectedItem(null)}
        onReserved={updateReservedItem}
      />

      <ImageLightbox
        src={lightboxItem?.imagePath ? getPublicImageUrl(lightboxItem.imagePath) : null}
        alt={lightboxItem ? `Foto de referência do item ${lightboxItem.name}` : ""}
        onClose={() => setLightboxItem(null)}
      />

      {toast ? (
        <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full border border-white/70 bg-ink px-5 py-3 text-center text-sm text-paper shadow-lift">
          {toast}
        </div>
      ) : null}
    </main>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-3xl border border-ink/5 bg-white/65 p-4 text-center shadow-hairline">
      <p className="font-display text-3xl leading-none text-ink">{value}</p>
      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-ash">
        {label}
      </p>
    </div>
  );
}

function RoomTabs({
  selectedRoom,
  onSelect,
  items,
}: {
  selectedRoom: Room;
  onSelect: (room: Room) => void;
  items: GiftItem[];
}) {
  return (
    <div className="flex gap-2 overflow-x-auto rounded-[1.75rem] border border-ink/5 bg-white/50 p-2 shadow-hairline">
      {ROOMS.map((room) => {
        const count = items.filter((item) => item.room === room).length;
        const isSelected = selectedRoom === room;
        return (
          <button
            key={room}
            type="button"
            aria-pressed={isSelected}
            onClick={() => onSelect(room)}
            className={cn(
              "focus-ring flex shrink-0 items-center gap-2 rounded-2xl px-4 py-3 text-sm font-medium transition duration-300",
              isSelected
                ? "bg-ink text-paper shadow-lift"
                : "text-stone hover:bg-white hover:text-ink",
            )}
          >
            <span>{room}</span>
            <span
              className={cn(
                "rounded-full px-2 py-0.5 text-[10px]",
                isSelected ? "bg-white/15 text-paper" : "bg-ink/5 text-ash",
              )}
            >
              {count}
            </span>
          </button>
        );
      })}
    </div>
  );
}

function GiftCard({
  item,
  index,
  onReserve,
  onOpenImage,
}: {
  item: GiftItem;
  index: number;
  onReserve: () => void;
  onOpenImage: () => void;
}) {
  const unavailable = item.status !== "available";
  const purchased = item.status === "purchased";
  const imageUrl = item.imagePath ? getPublicImageUrl(item.imagePath) : null;

  return (
    <article
      className="group animate-fadeIn rounded-[2rem] border border-white/70 bg-white/70 p-5 shadow-hairline backdrop-blur-xl transition duration-300 hover:-translate-y-1 hover:shadow-soft"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <div className="flex items-start gap-4">
        <ImageThumb src={imageUrl} alt={item.name} size="md" onClick={onOpenImage} />

        <div className="min-w-0 flex-1">
          <div className="mb-4 flex items-center gap-3">
            {purchased ? (
              <span className="flex h-7 w-7 items-center justify-center rounded-full bg-ink text-xs text-paper">
                ✓
              </span>
            ) : (
              <span className="h-2.5 w-2.5 rounded-full bg-ink/20 ring-4 ring-ink/5" />
            )}
            <StatusPill status={item.status} />
          </div>
          <h3
            className={cn(
              "truncate text-lg font-medium tracking-[-0.02em] text-ink transition",
              unavailable && "text-ash line-through decoration-ash/70 decoration-2",
            )}
          >
            {item.name}
          </h3>
        </div>
      </div>

      <button
        type="button"
        disabled={unavailable}
        onClick={onReserve}
        className={cn(
          "focus-ring mt-6 w-full rounded-2xl px-5 py-3 text-sm font-medium transition duration-300",
          unavailable
            ? "cursor-not-allowed bg-mist/25 text-ash"
            : "bg-ink text-paper shadow-lift hover:-translate-y-0.5 hover:bg-stone",
        )}
      >
        {unavailable ? STATUS_LABELS[item.status] : "Reservar"}
      </button>
    </article>
  );
}

function LoadingList() {
  return (
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
      {Array.from({ length: 6 }).map((_, index) => (
        <div
          key={index}
          className="h-40 animate-softPulse rounded-[2rem] border border-white/60 bg-white/50 shadow-hairline"
        />
      ))}
    </div>
  );
}

function ReserveModal({
  item,
  onClose,
  onReserved,
}: {
  item: GiftItem | null;
  onClose: () => void;
  onReserved: (item: GiftItem) => void;
}) {
  const [name, setName] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!item) return;
    setName("");
    setMessage("");
    setError(null);
  }, [item]);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!item) return;

    if (!name.trim()) {
      setError("Informe seu nome para reservar.");
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch(`/api/items/${item.id}/reserve`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, message }),
      });
      const data = await response.json();

      if (!response.ok) {
        throw new Error((data as { message?: string })?.message ?? "Não foi possível reservar este item.");
      }

      onReserved(data as GiftItem);
      onClose();
    } catch (reserveError) {
      setError(reserveError instanceof Error ? reserveError.message : "Erro inesperado.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal open={Boolean(item)} onClose={onClose}>
      <form onSubmit={handleSubmit} className="space-y-5">
        <div className="flex items-start justify-between gap-4">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">
              Reserva
            </p>
            <h2 className="mt-2 font-display text-4xl font-medium tracking-[-0.03em] text-ink">
              {item?.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="focus-ring rounded-full bg-white/70 px-4 py-2 text-sm text-stone transition hover:text-ink"
          >
            Fechar
          </button>
        </div>

        <label className="block space-y-2 text-sm font-medium text-stone">
          <span>Seu nome</span>
          <input
            className="input-shell"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Como devemos identificar sua reserva?"
            autoFocus
          />
        </label>

        <label className="block space-y-2 text-sm font-medium text-stone">
          <span>Mensagem opcional</span>
          <textarea
            className="input-shell min-h-28 resize-none"
            value={message}
            onChange={(event) => setMessage(event.target.value)}
            placeholder="Deixe um recado para Leonardo e Jennifer"
          />
        </label>

        {error ? (
          <div className="rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm text-stone">
            {error}
          </div>
        ) : null}

        <button
          type="submit"
          disabled={submitting}
          className="focus-ring w-full rounded-2xl bg-ink px-5 py-4 text-sm font-medium text-paper shadow-lift transition duration-300 hover:-translate-y-0.5 hover:bg-stone disabled:cursor-wait disabled:bg-stone"
        >
          {submitting ? "Confirmando..." : "Confirmar reserva"}
        </button>
      </form>
    </Modal>
  );
}
