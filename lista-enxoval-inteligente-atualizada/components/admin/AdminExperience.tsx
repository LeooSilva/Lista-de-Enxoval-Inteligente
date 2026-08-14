"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import { cn } from "@/lib/cn";
import {
  ROOMS,
  STATUS_LABELS,
  VIEW_LABELS,
  type GiftItem,
  type GiftStatus,
  type ItemView,
  type Room,
} from "@/types/gift";
import { getPublicImageUrl } from "@/lib/storage";
import { matchesSearch } from "@/lib/text";
import { useAdminAuth } from "@/lib/use-admin-auth";
import LogoMark from "@/components/ui/LogoMark";
import StatusPill from "@/components/ui/StatusPill";
import ImageThumb from "@/components/ui/ImageThumb";
import ImageLightbox from "@/components/ui/ImageLightbox";
import AdminNav from "@/components/admin/AdminNav";

type AdminRoomFilter = Room | "Todos";
type UpdatePayload = Partial<Pick<GiftItem, "name" | "room" | "status" | "reservedBy" | "message">>;

export default function AdminExperience() {
  const {
    checkingSession,
    authenticated,
    loginError,
    username,
    password,
    setUsername,
    setPassword,
    handleLogin,
    handleLogout: authLogout,
  } = useAdminAuth();
  const [items, setItems] = useState<GiftItem[]>([]);
  const [loadingItems, setLoadingItems] = useState(false);
  const [selectedRoom, setSelectedRoom] = useState<AdminRoomFilter>("Todos");
  const [search, setSearch] = useState("");
  const [view, setView] = useState<ItemView>("all");
  const [lightboxItem, setLightboxItem] = useState<GiftItem | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const loadItems = useCallback(async () => {
    setLoadingItems(true);
    try {
      const response = await fetch("/api/items", { cache: "no-store" });
      const data = (await response.json()) as GiftItem[];
      setItems(Array.isArray(data) ? data : []);
    } finally {
      setLoadingItems(false);
    }
  }, []);

  useEffect(() => {
    if (authenticated) void loadItems();
  }, [authenticated, loadItems]);

  useEffect(() => {
    if (!notice) return;
    const timeout = window.setTimeout(() => setNotice(null), 2600);
    return () => window.clearTimeout(timeout);
  }, [notice]);

  async function handleLogout() {
    await authLogout();
    setItems([]);
  }


  const filteredItems = useMemo(() => {
    return items
      .filter((item) => (selectedRoom === "Todos" ? true : item.room === selectedRoom))
      .filter((item) => (view === "all" ? true : item.status === view))
      .filter((item) => matchesSearch(item.name, search));
  }, [items, selectedRoom, view, search]);

  const hasActiveFilters = selectedRoom !== "Todos" || view !== "all" || search.trim().length > 0;

  function clearFilters() {
    setSelectedRoom("Todos");
    setView("all");
    setSearch("");
  }

  const stats = useMemo(() => {
    return {
      total: items.length,
      available: items.filter((item) => item.status === "available").length,
      reserved: items.filter((item) => item.status === "reserved").length,
      purchased: items.filter((item) => item.status === "purchased").length,
    };
  }, [items]);

  async function createItem(name: string, room: Room): Promise<GiftItem> {
    const response = await fetch("/api/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, room }),
    });

    const data = await response.json();

    if (!response.ok || !data.id) {
      throw new Error(data.message ?? data.error ?? "Não foi possível adicionar.");
    }

    const created = data as GiftItem;
    setItems((current) => [created, ...current]);
    setNotice("Item adicionado.");
    return created;
  }

  async function updateItem(id: string, payload: UpdatePayload) {
    const response = await fetch(`/api/items/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    
    const data = await response.json();

    if (!response.ok || !data.id) {
      throw new Error(data.message ?? data.error ?? "Não foi possível salvar.");
    }

    setItems((current) => current.map((item) => (item.id === id ? (data as GiftItem) : item)));
    setNotice("Item atualizado.");
  }

  async function deleteItem(id: string) {
    const shouldDelete = window.confirm("Excluir este item da lista?");
    if (!shouldDelete) return;

    const response = await fetch(`/api/items/${id}`, { method: "DELETE" });
    if (!response.ok) {
      const data = (await response.json().catch(() => ({}))) as { message?: string };
      throw new Error(data.message ?? "Não foi possível excluir.");
    }

    setItems((current) => current.filter((item) => item.id !== id));
    setNotice("Item excluído.");
  }

  async function submitItemImage(id: string, file: File, isReplace: boolean) {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`/api/admin/items/${id}/image`, {
      method: "POST",
      body: formData,
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.item) {
      throw new Error(data.message ?? "Não foi possível enviar a imagem.");
    }

    setItems((current) => current.map((item) => (item.id === id ? (data.item as GiftItem) : item)));
    setNotice(
      data.oversizeWarning
        ? "Imagem salva, mas ficou maior que o ideal mesmo após comprimir."
        : isReplace
          ? "Imagem substituída com sucesso."
          : "Imagem adicionada com sucesso.",
    );
    return data.item as GiftItem;
  }

  async function removeItemImage(id: string) {
    const shouldRemove = window.confirm("Tem certeza de que deseja remover a foto deste item?");
    if (!shouldRemove) return;

    const response = await fetch(`/api/admin/items/${id}/image`, { method: "DELETE" });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.item) {
      throw new Error(data.message ?? "Não foi possível remover a imagem.");
    }

    setItems((current) => current.map((item) => (item.id === id ? (data.item as GiftItem) : item)));
    setNotice("Imagem removida com sucesso.");
  }

  if (checkingSession) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 text-ink">
        <div className="animate-softPulse rounded-full border border-white/70 bg-white/70 px-6 py-4 text-sm text-stone shadow-soft">
          Carregando painel...
        </div>
      </main>
    );
  }

  if (!authenticated) {
    return (
      <main className="flex min-h-screen items-center justify-center px-5 py-16 text-ink">
        <div className="w-full max-w-md animate-fadeIn">
          <LogoMark compact />
          <form onSubmit={handleLogin} className="glass-panel mt-8 rounded-[2rem] p-6 sm:p-8">
            <p className="text-xs font-semibold uppercase tracking-[0.34em] text-ash">
              Painel admin
            </p>
            <h1 className="mt-3 font-display text-5xl font-medium tracking-[-0.04em]">
              Entrar
            </h1>
            <p className="mt-3 text-sm leading-6 text-stone">
              Acesso restrito para gerenciar a lista de Leonardo e Jennifer.
            </p>

            <div className="mt-8 space-y-4">
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Usuário</span>
                <input
                  className="input-shell"
                  value={username}
                  onChange={(event) => setUsername(event.target.value)}
                  autoComplete="username"
                />
              </label>
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Senha</span>
                <input
                  className="input-shell"
                  type="password"
                  value={password}
                  onChange={(event) => setPassword(event.target.value)}
                  autoComplete="current-password"
                />
              </label>
            </div>

            {loginError ? (
              <div className="mt-5 rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm text-stone">
                {loginError}
              </div>
            ) : null}

            <button
              type="submit"
              className="focus-ring mt-6 w-full rounded-2xl bg-ink px-5 py-4 text-sm font-medium text-paper shadow-lift transition duration-300 hover:-translate-y-0.5 hover:bg-stone"
            >
              Acessar painel
            </button>

            <Link
              href="/"
              className="focus-ring mt-4 block rounded-2xl px-5 py-3 text-center text-sm font-medium text-stone transition hover:text-ink"
            >
              Voltar ao site
            </Link>
          </form>
        </div>
      </main>
    );
  }

  return (
    <main className="min-h-screen px-5 py-8 text-ink sm:px-8 lg:py-10">
      <div className="mx-auto max-w-7xl">
        <header className="glass-panel flex flex-col gap-6 rounded-[2rem] p-5 sm:p-7 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex items-center gap-4">
            <LogoMark compact />
            <div>
              <p className="text-xs font-semibold uppercase tracking-[0.34em] text-ash">
                Admin
              </p>
              <h1 className="mt-2 font-display text-4xl font-medium tracking-[-0.04em] sm:text-5xl">
                Lista da casa
              </h1>
              <p className="mt-2 text-sm text-stone">
                Gerencie itens, reservas, mensagens e status.
              </p>
            </div>
          </div>

          <AdminNav active="itens" onLogout={() => void handleLogout()} />
        </header>

        <section className="mt-6 grid gap-3 sm:grid-cols-4">
          <AdminStat label="Itens" value={stats.total} />
          <AdminStat label="Disponíveis" value={stats.available} />
          <AdminStat label="Reservados" value={stats.reserved} />
          <AdminStat label="Adquiridos" value={stats.purchased} />
        </section>

        <section className="mt-6 grid gap-6 lg:grid-cols-[360px,1fr]">
          <div className="space-y-6">
            <AddItemCard onCreate={createItem} onUploadImage={submitItemImage} />
            <FilterCard selectedRoom={selectedRoom} onSelect={setSelectedRoom} items={items} />
          </div>

          <div className="glass-panel rounded-[2rem] p-4 sm:p-6">
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">
                  Itens
                </p>
                <h2 className="mt-2 font-display text-4xl font-medium tracking-[-0.04em]">
                  {selectedRoom}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => void loadItems()}
                className="focus-ring rounded-full border border-ink/10 bg-white/60 px-4 py-2 text-sm font-medium text-stone transition hover:text-ink"
              >
                Atualizar
              </button>
            </div>

            <div className="mt-5 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <input
                type="search"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Pesquisar item"
                className="input-shell sm:max-w-xs"
              />
              <div className="flex flex-wrap gap-2">
                {(Object.keys(VIEW_LABELS) as ItemView[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    aria-pressed={view === key}
                    onClick={() => setView(key)}
                    className={cn(
                      "focus-ring rounded-full px-3 py-1.5 text-xs font-medium transition",
                      view === key ? "bg-ink text-paper" : "bg-white/65 text-stone hover:text-ink",
                    )}
                  >
                    {VIEW_LABELS[key]}
                  </button>
                ))}
              </div>
            </div>

            <div className="soft-divider my-6" />

            {loadingItems ? (
              <div className="rounded-[2rem] border border-dashed border-ink/10 p-10 text-center text-sm text-stone">
                Carregando itens...
              </div>
            ) : filteredItems.length > 0 ? (
              <div className="space-y-4">
                {filteredItems.map((item) => (
                  <AdminItemCard
                    key={item.id}
                    item={item}
                    onSave={updateItem}
                    onDelete={deleteItem}
                    onUploadImage={submitItemImage}
                    onRemoveImage={removeItemImage}
                    onOpenImage={() => setLightboxItem(item)}
                  />
                ))}
              </div>
            ) : (
              <div className="rounded-[2rem] border border-dashed border-ink/10 p-10 text-center text-sm text-stone">
                <p>{hasActiveFilters ? "Nenhum item encontrado com esses filtros." : "Nenhum item neste filtro."}</p>
                {hasActiveFilters ? (
                  <button
                    type="button"
                    onClick={clearFilters}
                    className="focus-ring mt-4 rounded-full border border-ink/10 bg-white/60 px-5 py-2 text-xs font-medium text-stone transition hover:text-ink"
                  >
                    Limpar filtros
                  </button>
                ) : null}
              </div>
            )}
          </div>
        </section>
      </div>

      <ImageLightbox
        src={lightboxItem?.imagePath ? getPublicImageUrl(lightboxItem.imagePath) : null}
        alt={lightboxItem ? `Foto de referência do item ${lightboxItem.name}` : ""}
        onClose={() => setLightboxItem(null)}
      />

      {notice ? (
        <div className="fixed bottom-5 left-1/2 z-50 w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-full border border-white/70 bg-ink px-5 py-3 text-center text-sm text-paper shadow-lift">
          {notice}
        </div>
      ) : null}
    </main>
  );
}

function AdminStat({ label, value }: { label: string; value: number }) {
  return (
    <div className="glass-panel rounded-[1.75rem] p-5">
      <p className="font-display text-4xl leading-none tracking-[-0.04em]">{value}</p>
      <p className="mt-2 text-[10px] font-semibold uppercase tracking-[0.24em] text-ash">
        {label}
      </p>
    </div>
  );
}

function AddItemCard({
  onCreate,
  onUploadImage,
}: {
  onCreate: (name: string, room: Room) => Promise<GiftItem>;
  onUploadImage: (id: string, file: File, isReplace: boolean) => Promise<GiftItem>;
}) {
  const [name, setName] = useState("");
  const [room, setRoom] = useState<Room>("Sala");
  const [file, setFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (!name.trim()) {
      setError("Informe o nome do item.");
      return;
    }

    setSubmitting(true);
    try {
      const created = await onCreate(name, room);

      // O item já foi criado normalmente; a foto é só um passo extra opcional
      // logo em seguida. Se o upload falhar, o item continua existindo sem
      // foto — nunca desfazemos a criação por causa disso.
      if (file) {
        try {
          await onUploadImage(created.id, file, false);
        } catch (imageError) {
          setError(
            imageError instanceof Error
              ? `Item criado, mas a foto falhou: ${imageError.message}`
              : "Item criado, mas a foto falhou ao enviar.",
          );
        }
      }

      setName("");
      setRoom("Sala");
      setFile(null);
    } catch (createError) {
      setError(createError instanceof Error ? createError.message : "Erro inesperado.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">Novo item</p>
      <h2 className="mt-2 font-display text-4xl font-medium tracking-[-0.04em]">Adicionar</h2>

      <div className="mt-6 space-y-4">
        <label className="block space-y-2 text-sm font-medium text-stone">
          <span>Nome do item</span>
          <input
            className="input-shell"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="Ex: Air Fryer"
          />
        </label>

        <label className="block space-y-2 text-sm font-medium text-stone">
          <span>Cômodo</span>
          <select
            className="input-shell"
            value={room}
            onChange={(event) => setRoom(event.target.value as Room)}
          >
            {ROOMS.map((entry) => (
              <option key={entry} value={entry}>
                {entry}
              </option>
            ))}
          </select>
        </label>

        <label className="block space-y-2 text-sm font-medium text-stone">
          <span>Foto (opcional)</span>
          <input
            type="file"
            accept="image/jpeg,image/png,image/webp"
            onChange={(event) => setFile(event.target.files?.[0] ?? null)}
            className="input-shell file:mr-3 file:rounded-full file:border-0 file:bg-ink file:px-4 file:py-2 file:text-xs file:font-medium file:text-paper"
          />
          <span className="block text-xs font-normal text-ash">JPEG, PNG ou WEBP. Pode adicionar depois também.</span>
        </label>
      </div>

      {error ? <p className="mt-4 text-sm text-stone">{error}</p> : null}

      <button
        type="submit"
        disabled={submitting}
        className="focus-ring mt-6 w-full rounded-2xl bg-ink px-5 py-4 text-sm font-medium text-paper shadow-lift transition hover:bg-stone disabled:cursor-wait disabled:bg-stone"
      >
        {submitting ? "Adicionando..." : "Adicionar item"}
      </button>
    </form>
  );
}

function FilterCard({
  selectedRoom,
  onSelect,
  items,
}: {
  selectedRoom: AdminRoomFilter;
  onSelect: (room: AdminRoomFilter) => void;
  items: GiftItem[];
}) {
  const filters: AdminRoomFilter[] = ["Todos", ...ROOMS];

  return (
    <div className="glass-panel rounded-[2rem] p-5 sm:p-6">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-ash">Filtros</p>
      <div className="mt-5 flex flex-wrap gap-2">
        {filters.map((filter) => {
          const isSelected = selectedRoom === filter;
          const count = filter === "Todos" ? items.length : items.filter((item) => item.room === filter).length;
          return (
            <button
              key={filter}
              type="button"
              onClick={() => onSelect(filter)}
              className={cn(
                "focus-ring rounded-full px-4 py-2 text-sm font-medium transition",
                isSelected ? "bg-ink text-paper" : "bg-white/65 text-stone hover:text-ink",
              )}
            >
              {filter} <span className="opacity-60">{count}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

function AdminItemCard({
  item,
  onSave,
  onDelete,
  onUploadImage,
  onRemoveImage,
  onOpenImage,
}: {
  item: GiftItem;
  onSave: (id: string, payload: UpdatePayload) => Promise<void>;
  onDelete: (id: string) => Promise<void>;
  onUploadImage: (id: string, file: File, isReplace: boolean) => Promise<GiftItem>;
  onRemoveImage: (id: string) => Promise<void>;
  onOpenImage: () => void;
}) {
  const [name, setName] = useState(item.name);
  const [room, setRoom] = useState<Room>(item.room);
  const [status, setStatus] = useState<GiftStatus>(item.status);
  const [reservedBy, setReservedBy] = useState(item.reservedBy ?? "");
  const [message, setMessage] = useState(item.message ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [imageBusy, setImageBusy] = useState(false);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    setName(item.name);
    setRoom(item.room);
    setStatus(item.status);
    setReservedBy(item.reservedBy ?? "");
    setMessage(item.message ?? "");
    setError(null);
  }, [item]);

  const changed =
    name !== item.name ||
    room !== item.room ||
    status !== item.status ||
    reservedBy !== (item.reservedBy ?? "") ||
    message !== (item.message ?? "");

  const imageUrl = item.imagePath ? getPublicImageUrl(item.imagePath) : null;

  async function save(payload?: UpdatePayload) {
    setBusy(true);
    setError(null);
    try {
      await onSave(item.id, payload ?? { name, room, status, reservedBy, message });
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : "Erro inesperado.");
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    setBusy(true);
    setError(null);
    try {
      await onDelete(item.id);
    } catch (deleteError) {
      setError(deleteError instanceof Error ? deleteError.message : "Erro inesperado.");
      setBusy(false);
    }
  }

  async function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = ""; // permite selecionar o mesmo arquivo de novo depois
    if (!file) return;

    setImageBusy(true);
    setImageError(null);
    try {
      await onUploadImage(item.id, file, Boolean(item.imagePath));
    } catch (uploadError) {
      setImageError(uploadError instanceof Error ? uploadError.message : "Erro inesperado.");
    } finally {
      setImageBusy(false);
    }
  }

  async function handleRemoveImage() {
    setImageBusy(true);
    setImageError(null);
    try {
      await onRemoveImage(item.id);
    } catch (removeError) {
      setImageError(removeError instanceof Error ? removeError.message : "Erro inesperado.");
    } finally {
      setImageBusy(false);
    }
  }

  return (
    <article className="rounded-[2rem] border border-white/70 bg-white/65 p-4 shadow-hairline transition hover:shadow-soft sm:p-5">
      <div className="flex flex-col gap-4 xl:flex-row xl:items-start xl:justify-between">
        <div className="flex flex-1 gap-4">
          <div className="flex shrink-0 flex-col items-center gap-2">
            <ImageThumb src={imageUrl} alt={item.name} size="lg" onClick={imageUrl ? onOpenImage : undefined} />
            <label
              className={cn(
                "focus-ring cursor-pointer rounded-full px-3 py-1 text-center text-[11px] font-medium transition",
                imageBusy
                  ? "cursor-wait bg-mist/25 text-ash"
                  : "bg-white/70 text-stone hover:text-ink",
              )}
            >
              {imageBusy ? "Enviando..." : imageUrl ? "Trocar foto" : "Adicionar foto"}
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={handleFileChange}
                disabled={imageBusy}
                className="sr-only"
              />
            </label>
            {imageUrl ? (
              <button
                type="button"
                disabled={imageBusy}
                onClick={() => void handleRemoveImage()}
                className="focus-ring text-center text-[11px] font-medium text-ash transition hover:text-stone disabled:cursor-wait"
              >
                Remover foto
              </button>
            ) : null}
          </div>

          <div className="min-w-0 flex-1 space-y-4">
            <div className="flex flex-wrap items-center gap-3">
              <StatusPill status={item.status} />
              {item.reservedBy ? (
                <span className="rounded-full bg-mist/20 px-3 py-1 text-xs font-medium text-stone">
                  Reservado por {item.reservedBy}
                </span>
              ) : null}
            </div>

            <div className="grid gap-3 md:grid-cols-3">
              <label className="block space-y-2 text-sm font-medium text-stone md:col-span-1">
                <span>Item</span>
                <input className="input-shell" value={name} onChange={(event) => setName(event.target.value)} />
              </label>
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Cômodo</span>
                <select
                  className="input-shell"
                  value={room}
                  onChange={(event) => setRoom(event.target.value as Room)}
                >
                  {ROOMS.map((entry) => (
                    <option key={entry} value={entry}>
                      {entry}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block space-y-2 text-sm font-medium text-stone">
                <span>Status</span>
                <select
                  className="input-shell"
                  value={status}
                  onChange={(event) => setStatus(event.target.value as GiftStatus)}
                >
                  {Object.entries(STATUS_LABELS).map(([value, label]) => (
                    <option key={value} value={value}>
                      {label}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            {(item.reservedBy || status === "reserved") && (
              <div className="grid gap-3 md:grid-cols-2">
                <label className="block space-y-2 text-sm font-medium text-stone">
                  <span>Nome de quem reservou</span>
                  <input
                    className="input-shell"
                    value={reservedBy}
                    onChange={(event) => setReservedBy(event.target.value)}
                    placeholder="Sem reserva"
                  />
                </label>
                <label className="block space-y-2 text-sm font-medium text-stone">
                  <span>Mensagem</span>
                  <input
                    className="input-shell"
                    value={message}
                    onChange={(event) => setMessage(event.target.value)}
                    placeholder="Sem mensagem"
                  />
                </label>
              </div>
            )}

            {error ? <p className="text-sm text-stone">{error}</p> : null}
            {imageError ? <p className="text-sm text-stone">{imageError}</p> : null}
          </div>
        </div>

        <div className="grid gap-2 sm:grid-cols-3 xl:w-48 xl:grid-cols-1">
          <button
            type="button"
            disabled={!changed || busy}
            onClick={() => void save()}
            className="focus-ring rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-paper transition hover:bg-stone disabled:cursor-not-allowed disabled:bg-mist disabled:text-stone"
          >
            Salvar
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void save({ status: "purchased" })}
            className="focus-ring rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm font-medium text-stone transition hover:text-ink disabled:cursor-wait"
          >
            Marcar adquirido
          </button>
          <button
            type="button"
            disabled={busy}
            onClick={() => void remove()}
            className="focus-ring rounded-2xl border border-ink/10 bg-white/70 px-4 py-3 text-sm font-medium text-stone transition hover:text-ink disabled:cursor-wait"
          >
            Excluir
          </button>
        </div>
      </div>
    </article>
  );
}