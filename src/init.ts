import { addMemory, searchMemory } from "./memory/localMemory.js";

async function ensureCapability(content: string) {
  const existing = await searchMemory({
    query: content,
    types: ["capability"],
    limit: 1,
    minScore: 0.95
  });

  if (existing.length === 0) {
    await addMemory({
      type: "capability",
      content
    });

    console.log("Seeded capability:", content);
  }
}

export async function initAgent() {
  console.log("Initializing agent...");

  await ensureCapability(
    "Can create files using the create_file tool."
  );

  console.log("Agent initialization complete.");
}