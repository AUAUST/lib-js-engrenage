import type { Directory } from "#types/Directory.ts";
import type { File } from "#types/File.ts";

export interface DiscoveredWorkspace {
  readonly dir: Directory;
  readonly file: File;
  readonly purpose?: string;
  readonly debt?: string;
  readonly remainder: Readonly<Record<string, unknown>>;
}
