import fs from "fs/promises";
import { z } from "zod";

const schema = z.object({
  path: z.string(),
  content: z.string()
});

export async function createFile(args: unknown) {
  const parsed = schema.parse(args);

  await fs.writeFile(parsed.path, parsed.content);
  return `File created at ${parsed.path}`;
}