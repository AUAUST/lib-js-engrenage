import type { Directory } from "#types/Directory.ts";

export function isBelow(directory: Directory, path: string): boolean {
  return directory === "." || path.startsWith(`${directory}/`);
}
