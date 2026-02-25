
import { runAgent } from "./agent.js";

const userInput = process.argv.slice(2).join(" ");

if (!userInput) {
  console.log("Please provide input text.");
  process.exit(0);
}

runAgent(userInput);
