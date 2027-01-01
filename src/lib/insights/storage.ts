export interface SafeStore {
  get: (key: string) => string | null;
  set: (key: string, value: string) => void;
  remove: (key: string) => void;
}

/** Web storage that never throws; what it cannot keep stays in memory for this page. */
export function safeStore(storage: () => Storage): SafeStore {
  const memory = new Map<string, string>();
  return {
    get(key) {
      try {
        const value = storage().getItem(key);
        if (value !== null) return value;
      } catch {
        // storage blocked
      }
      return memory.get(key) ?? null;
    },
    set(key, value) {
      memory.set(key, value);
      try {
        storage().setItem(key, value);
      } catch {
        // storage blocked or full
      }
    },
    remove(key) {
      memory.delete(key);
      try {
        storage().removeItem(key);
      } catch {
        // storage blocked
      }
    },
  };
}

/** Random v4 id. `crypto.randomUUID` is missing on plain http. */
export function uuid(): string {
  const bytes = new Uint8Array(16);
  try {
    crypto.getRandomValues(bytes);
  } catch {
    for (let i = 0; i < bytes.length; i++) bytes[i] = Math.floor(Math.random() * 256);
  }
  bytes[6] = (bytes[6] & 0x0f) | 0x40;
  bytes[8] = (bytes[8] & 0x3f) | 0x80;
  const hex = Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
  return hex.replace(/^(.{8})(.{4})(.{4})(.{4})(.{12})$/, "$1-$2-$3-$4-$5");
}
