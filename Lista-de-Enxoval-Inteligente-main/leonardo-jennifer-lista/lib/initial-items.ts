import type { GiftItem } from "@/types/gift";

const now = "2026-01-01T00:00:00.000Z";

export const initialItems: GiftItem[] = [
  { id: "sala-sofa", name: "Sofá", room: "Sala", status: "available", createdAt: now, updatedAt: now },
  { id: "sala-rack", name: "Rack da sala", room: "Sala", status: "available", createdAt: now, updatedAt: now },
  { id: "sala-mesa-centro", name: "Mesa de centro", room: "Sala", status: "available", createdAt: now, updatedAt: now },
  { id: "sala-tapete", name: "Tapete para sala", room: "Sala", status: "available", createdAt: now, updatedAt: now },
  { id: "sala-cortina", name: "Cortina", room: "Sala", status: "available", createdAt: now, updatedAt: now },

  { id: "cozinha-air-fryer", name: "Air Fryer", room: "Cozinha", status: "available", createdAt: now, updatedAt: now },
  { id: "cozinha-panelas", name: "Jogo de panelas", room: "Cozinha", status: "available", createdAt: now, updatedAt: now },
  { id: "cozinha-liquidificador", name: "Liquidificador", room: "Cozinha", status: "available", createdAt: now, updatedAt: now },
  { id: "cozinha-pratos", name: "Jogo de pratos", room: "Cozinha", status: "available", createdAt: now, updatedAt: now },
  { id: "cozinha-faqueiro", name: "Faqueiro", room: "Cozinha", status: "available", createdAt: now, updatedAt: now },

  { id: "quarto-cama", name: "Jogo de cama", room: "Quarto", status: "available", createdAt: now, updatedAt: now },
  { id: "quarto-travesseiros", name: "Travesseiros", room: "Quarto", status: "available", createdAt: now, updatedAt: now },
  { id: "quarto-abajur", name: "Abajur", room: "Quarto", status: "available", createdAt: now, updatedAt: now },
  { id: "quarto-cabides", name: "Cabides", room: "Quarto", status: "available", createdAt: now, updatedAt: now },
  { id: "quarto-espelho", name: "Espelho", room: "Quarto", status: "available", createdAt: now, updatedAt: now },

  { id: "banheiro-toalhas", name: "Jogo de toalhas", room: "Banheiro", status: "available", createdAt: now, updatedAt: now },
  { id: "banheiro-lixeira", name: "Lixeira", room: "Banheiro", status: "available", createdAt: now, updatedAt: now },
  { id: "banheiro-organizadores", name: "Organizadores", room: "Banheiro", status: "available", createdAt: now, updatedAt: now },
  { id: "banheiro-tapete", name: "Tapete de banheiro", room: "Banheiro", status: "available", createdAt: now, updatedAt: now },

  { id: "varanda-poltronas", name: "Poltronas para varanda", room: "Varanda", status: "available", createdAt: now, updatedAt: now },
  { id: "varanda-mesa", name: "Mesa lateral", room: "Varanda", status: "available", createdAt: now, updatedAt: now },
  { id: "varanda-vasos", name: "Vasos decorativos", room: "Varanda", status: "available", createdAt: now, updatedAt: now },

  { id: "escritorio-cadeira", name: "Cadeira de escritório", room: "Escritório", status: "available", createdAt: now, updatedAt: now },
  { id: "escritorio-luminaria", name: "Luminária", room: "Escritório", status: "available", createdAt: now, updatedAt: now },
  { id: "escritorio-organizador", name: "Organizador", room: "Escritório", status: "available", createdAt: now, updatedAt: now },
  { id: "escritorio-prateleira", name: "Prateleira", room: "Escritório", status: "available", createdAt: now, updatedAt: now },
];
