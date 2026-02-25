import { ChromaClient } from "chromadb";
import { embed } from "./embedding.js";
import { MemoryEntry } from "./types.js";
import crypto from "crypto";

const client = new ChromaClient();

const COLLECTION_NAME = "agent_memory";

let collectionPromise = client.getOrCreateCollection({
  name: COLLECTION_NAME
});

export async function addMemory(entry: Omit<MemoryEntry, "id">) {
  const collection = await collectionPromise;

  const id = crypto.randomUUID();
  const embedding = await embed(entry.content);

  await collection.add({
    ids: [id],
    embeddings: [embedding],
    documents: [entry.content],
    metadatas: [{ type: entry.type, timestamp: entry.timestamp }]
  });
}

export async function searchMemory(query: string, limit = 5) {
  const collection = await collectionPromise;

  const embedding = await embed(query);

  const results = await collection.query({
    queryEmbeddings: [embedding],
    nResults: limit
  });

  return results.documents?.[0] ?? [];
}