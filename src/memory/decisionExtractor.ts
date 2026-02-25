import axios from "axios";

type DecisionExtractionResult = {
  decisions: string[];
};

const SYSTEM_PROMPT = `
You extract long-term decisions from conversations.

Rules:
- Only extract stable, long-term decisions.
- Ignore temporary actions.
- Ignore summaries.
- If no long-term decision exists, return: {"decisions":[]}

Respond ONLY as valid JSON:

{
  "decisions": ["decision 1", "decision 2"]
}
`;

export async function extractDecisions(
  conversation: string
): Promise<string[]> {
  const prompt = `
${SYSTEM_PROMPT}

Conversation:
${conversation}
`;

  const res = await axios.post("http://localhost:11434/api/generate", {
    model: "llama3",
    prompt,
    stream: false,
    options: { temperature: 0 }
  });

  const raw = res.data.response.trim();

  try {
    const parsed: DecisionExtractionResult = JSON.parse(raw);
    return parsed.decisions || [];
  } catch {
    return [];
  }
}