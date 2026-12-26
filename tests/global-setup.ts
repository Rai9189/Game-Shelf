import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  export interface ProvidedContext {
    databaseFolder: string;
  }
}

// On Windows, libSQL locks database files until its process exits,
// so the folder is removed here instead of after each test.
export default function setup(project: TestProject) {
  const folder = mkdtempSync(join(tmpdir(), "toko-game-"));
  project.provide("databaseFolder", folder);
  return () => rmSync(folder, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 });
}
