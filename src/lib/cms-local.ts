import { DatabaseSync } from "node:sqlite";
import path from "path";

export function openLocalCms() {
  return new DatabaseSync(path.join(process.cwd(), "data", "anorix.local.db"), { readOnly: true });
}

export function parseJsonArray(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === "string") {
    const trimmed = value.trim();
    if (!trimmed) return [];
    try {
      const parsed = JSON.parse(trimmed);
      if (Array.isArray(parsed)) return parsed.map(String);
    } catch {
      /* ignore */
    }
  }
  return [];
}

export function useLocalCms() {
  return process.env.NODE_ENV !== "production";
}
