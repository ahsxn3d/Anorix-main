import { randomUUID } from "crypto";
import { mkdirSync, appendFileSync, existsSync } from "fs";
import { DatabaseSync } from "node:sqlite";
import path from "path";

export type LocalInquiry = {
  name: string;
  email: string;
  company?: string | null;
  projectType?: string | null;
  budget?: string | null;
  timeline?: string | null;
  message: string;
  sourcePage?: string | null;
};

function dataDir() {
  return path.join(process.cwd(), "data");
}

function dbPath() {
  return path.join(dataDir(), "anorix.local.db");
}

function jsonlPath() {
  return path.join(dataDir(), "inquiries.jsonl");
}

/** Always-on file fallback: one JSON line per brief. Works without SQLite or a cloud database. */
export function saveInquiryJsonl(input: LocalInquiry) {
  mkdirSync(dataDir(), { recursive: true });
  appendFileSync(
    jsonlPath(),
    JSON.stringify({ id: randomUUID(), ...input, createdAt: new Date().toISOString() }) + "\n",
    "utf8",
  );
}

/** Write a contact brief to the shared local SQLite used by Anorix Admin, if that file exists. */
export function saveLocalInquiry(input: LocalInquiry) {
  saveInquiryJsonl(input);
  if (!existsSync(dbPath())) return;
  const db = new DatabaseSync(dbPath());
  try {
    const now = new Date().toISOString();
    db.prepare(
      `INSERT INTO ContactSubmission (
        id, name, email, company, projectType, budget, timeline, message,
        sourcePage, status, priority, notes, internalNotes, createdAt, updatedAt
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'UNREAD', 'NORMAL', NULL, '[]', ?, ?)`,
    ).run(
      randomUUID(),
      input.name,
      input.email,
      input.company ?? "",
      input.projectType ?? "General Inquiry",
      input.budget ?? "Undisclosed",
      input.timeline ?? "Standard",
      input.message,
      input.sourcePage ?? null,
      now,
      now,
    );
  } finally {
    db.close();
  }
}
