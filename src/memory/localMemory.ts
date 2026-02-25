import fs from "fs/promises";
import path from "path";
import crypto from "crypto";
import { embed } from "./embedding.js";
import { MemoryEntry, MemoryType, MemorySearchResult } from "./types.js";

const MEMORY_PATH = path.resolve("memory.json");

async function loadMemory(): Promise<MemoryEntry[]> {
  try {
    const data = await fs.readFile(MEMORY_PATH, "utf-8");
    return JSON.parse(data);
  } catch {
    return [];
  }
}

async function saveMemory(entries: MemoryEntry[]) {
  await fs.writeFile(MEMORY_PATH, JSON.stringify(entries, null, 2));
}

function cosineSimilarity(a: number[], b: number[]): number {
  const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
  const normA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
  const normB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
  return dot / (normA * normB);
}

/* ------------------------------
   ADD MEMORY
-------------------------------- */

export async function addMemory(entry: {
  type: MemoryType;
  content: string;
  timestamp?: number;
}) {
  const entries = await loadMemory();
  const embedding = await embed(entry.content);

  const SIM_THRESHOLD = 0.95;

  let duplicateIndex: number | null = null;

  for (let i = 0; i < entries.length; i++) {
    const existing = entries[i];

    if (existing.type !== entry.type) continue;

    const similarity = cosineSimilarity(embedding, existing.embedding);

    if (similarity > SIM_THRESHOLD) {
      duplicateIndex = i;
      break;
    }
  }

  // --- Policy Handling ---

  if (duplicateIndex !== null) {
    if (entry.type === "summary") {
      // skip new summary
      return;
    }

    if (entry.type === "decision") {
      // replace old decision
      entries.splice(duplicateIndex, 1);
    }

    // tool_experience → do nothing (keep both)
  }

  const newEntry: MemoryEntry = {
    id: crypto.randomUUID(),
    type: entry.type,
    content: entry.content,
    embedding,
    timestamp: entry.timestamp ?? Date.now(),
  };

  entries.push(newEntry);
  await saveMemory(entries);
}
/* ------------------------------
   SEARCH MEMORY
-------------------------------- */

export async function searchMemory(options: {
  query: string;
  limit?: number;
  types?: MemoryType[];
  minScore?: number;
}): Promise<MemorySearchResult[]> {
  const { query, limit = 5, types, minScore = 0 } = options;

  const entries = await loadMemory();
  if (entries.length === 0) return [];

  const queryEmbedding = await embed(query);

  const filtered = types
    ? entries.filter((e) => types.includes(e.type))
    : entries;

  const scored: MemorySearchResult[] = filtered.map((e) => ({
    id: e.id,
    type: e.type,
    content: e.content,
    timestamp: e.timestamp,
    score: cosineSimilarity(queryEmbedding, e.embedding),
  }));

  return scored
    .filter((e) => e.score >= minScore)
    .sort((a, b) => b.score - a.score)
    .slice(0, limit);
}
