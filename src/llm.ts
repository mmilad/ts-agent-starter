import axios from "axios";

const SYSTEM_PROMPT = `
You are an AI agent.

You MUST respond in JSON.

If a tool is needed, respond ONLY with:

{
  "tool": "tool_name",
  "args": { ... }
}

If no tool is needed, respond ONLY with:

{
  "text": "your response"
}

Available tools:
- create_file(path: string, content: string)
`;

export async function queryLLM(prompt: string): Promise<any> {
  const fullPrompt = `
${SYSTEM_PROMPT}

User: ${prompt}
`;

  const res = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3",
    prompt: fullPrompt,
    stream: false,
    options: {
      temperature: 0
    }
  });

  const raw = res.data.response.trim();

  try {
    return JSON.parse(raw);
  } catch {
    return { text: raw };
  }
}