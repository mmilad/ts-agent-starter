import { queryLLM } from "./llm.js";
import { executeTool } from "./toolRegistry.js";
import { addMemory, searchMemory } from "./memory/localMemory.js";
import { MemoryType, MemorySearchResult } from "./memory/types.js";
import { extractDecisions } from "./memory/decisionExtractor.js";

function buildMemoryContext(memories: MemorySearchResult[]) {
  if (memories.length === 0) return "";

  const grouped: Record<MemoryType, MemorySearchResult[]> = {
    decision: [],
    tool_experience: [],
    summary: [],
    capability: []
  };

  for (const m of memories) {
    grouped[m.type].push(m);
  }

  let context = "\nRelevant Past Context:\n";

  if (grouped.capability.length) {
    context += "\nKnown Capabilities:\n";
    grouped.capability.forEach(m => {
      context += `- ${m.content}\n`;
    });
  }
  
  if (grouped.decision.length) {
    context += "\nPast Decisions:\n";
    grouped.decision.forEach(m => {
      context += `- ${m.content}\n`;
    });
  }

  if (grouped.tool_experience.length) {
    context += "\nPast Tool Experiences:\n";
    grouped.tool_experience.forEach(m => {
      context += `- ${m.content}\n`;
    });
  }

  if (grouped.summary.length) {
    context += "\nSession Summaries:\n";
    grouped.summary.forEach(m => {
      context += `- ${m.content}\n`;
    });
  }

  return context + "\n";
}

export async function runAgent(input: string) {
  console.log("User:", input);

  // 🔎 Structured Retrieval
  const memories = await searchMemory({
    query: input,
    limit: 5
  });

  const memoryContext = buildMemoryContext(memories);

  const response = await queryLLM(memoryContext + "User: " + input);

  if (response.tool) {
    console.log("Tool requested:", response.tool);

    const result = await executeTool(response.tool, response.args);

    console.log("Tool result:", result);

    await addMemory({
      type: "tool_experience",
      content: `Tool ${response.tool} executed successfully.`
    });

    console.log("Assistant:", result);
  } else {
    console.log("Assistant:", response.text);
  }
  const decisions = await extractDecisions(
    `User: ${input}\nAssistant: ${
      response.tool ? "Tool executed." : response.text
    }`
  );
  
  for (const decision of decisions) {
    await addMemory({
      type: "decision",
      content: decision
    });
  }
}