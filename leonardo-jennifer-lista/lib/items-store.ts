import "server-only";

import { promises as fs } from "node:fs";
import path from "node:path";
import type { GiftItem } from "@/types/gift";
import { initialItems } from "@/lib/initial-items";

const DATA_DIR = path.join(process.cwd(), "data");
const DATA_FILE = path.join(DATA_DIR, "items.json");

async function fileExists(filePath: string) {
  try {
    await fs.access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function ensureDataFile() {
  await fs.mkdir(DATA_DIR, { recursive: true });

  if (!(await fileExists(DATA_FILE))) {
    await fs.writeFile(DATA_FILE, JSON.stringify(initialItems, null, 2), "utf8");
  }
}

export async function readItems(): Promise<GiftItem[]> {
  await ensureDataFile();
  const raw = await fs.readFile(DATA_FILE, "utf8");
  const parsed = JSON.parse(raw) as GiftItem[];
  return Array.isArray(parsed) ? parsed : [];
}

export async function writeItems(items: GiftItem[]) {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tempFile = `${DATA_FILE}.tmp`;
  await fs.writeFile(tempFile, JSON.stringify(items, null, 2), "utf8");
  await fs.rename(tempFile, DATA_FILE);
}
