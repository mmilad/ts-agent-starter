import { createFile } from "./tools/createFile.js";

export async function executeTool(name: string, args: any) {
  switch (name) {
    case "create_file":
      return createFile(args);
    default:
      throw new Error("Unknown tool: " + name);
  }
}