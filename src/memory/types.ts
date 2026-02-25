export type MemoryType =
  | "decision"
  | "tool_experience"
  | "summary"
  | "capability";
  
export type MemoryEntry = {
  id: string;
  type: MemoryType;
  content: string;
  embedding: number[];
  timestamp: number;
};

export type MemorySearchResult = {
  id: string;
  type: MemoryType;
  content: string;
  score: number;
  timestamp: number;
};

