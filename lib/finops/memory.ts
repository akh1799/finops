interface MemoryItem {
  timestamp: string;
  ai: {
    summary: string;
    rootCause: string;
    actions: string[];
  };
  signals: Array<{ id: string; timestamp: string; source: string; title: string }>;
}

const MEM_LIMIT = 20;
const ring: MemoryItem[] = [];

export function pushMemory(item: MemoryItem) {
  ring.push(item);
  if (ring.length > MEM_LIMIT) {
    ring.shift();
  }
}

export function getRecentMemories(limit = 5): MemoryItem[] {
  return ring.slice(Math.max(0, ring.length - limit));
}


